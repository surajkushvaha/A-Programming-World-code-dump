import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import * as session from 'express-session';
import helmet from 'helmet';
import { getAllowedOriginsFromDb } from './getAllowedOriginsFromDb';
import { flashMiddleware } from './middleware/flash.middleware';
import { randomUUID } from 'crypto';
import { ConfigService } from '@nestjs/config';
import * as redis from 'redis';
import * as cookieParser from 'cookie-parser';
import { RedisStore } from 'connect-redis';
import * as passport from 'passport';
import rateLimit from 'express-rate-limit';
import * as csurf from 'csurf';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>( AppModule );
  const configService = app.get( ConfigService );

  const redisClient = redis.createClient( {
    url: configService.getOrThrow( 'REDIS_URL' ),
    password: configService.getOrThrow( 'REDIS_PASSWORD' )
  } );
  await redisClient.connect();
  const allowedOrigins = await getAllowedOriginsFromDb();

  app.enableCors( {
    origin: ( origin, callback ) => {
      console.log( 'Incoming Origin:', origin );
      console.log( 'Allowed Origins:', allowedOrigins );
      if ( !origin || origin === 'null' || allowedOrigins.includes( origin ) ) {
        callback( null, true );
      } else {
        callback( new Error( 'Not allowed by CORS' ) );
      }
    },
    credentials: true,
  } );

  // Views
  app.useStaticAssets( join( __dirname, '..', 'public' ) );
  app.setBaseViewsDir( join( __dirname, '..', 'views' ) );
  app.setViewEngine( 'ejs' );

  // Sessions
  app.use(
    session( {
      store: new RedisStore( { client: redisClient } ),
      secret: configService.getOrThrow( 'SESSION_SECRET' ),
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
      },
    } ),
  );

  // Nonce Middleware (before Helmet)
  app.use( ( req, res, next ) => {
    res.locals.nonce = randomUUID();
    next();
  } );

  app.use( passport.initialize() );
  app.use( passport.session() );

  app.use(
    rateLimit( {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100,
      message: 'Too many requests, please try again later.',
    } ),
  );

  // Helmet CSP
  app.use( helmet() );
  app.use(
    helmet.contentSecurityPolicy( {
      useDefaults: true,
      directives: {
        defaultSrc: [ "'self'" ],
        scriptSrc: [
          "'self'",
          // @ts-ignore
          ( req, res ) => `'nonce-${ res.locals.nonce }'`, // ✅ Will now work properly
        ],
      },
    } ),
  );
  app.use( cookieParser() );
  // Flash middleware after nonce
  app.use( flashMiddleware );
  // Must be after cookieParser & session
  app.use((req, res, next) => {
    // Skip CSRF for API routes
    if (req.path.startsWith('/api/')) {
      return next();
    }
    return csurf({ cookie: true })(req, res, next);
  });
 // Expose token to views or APIs
  app.use( ( req, res, next ) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }
    res.locals.csrfToken = req.csrfToken();
    next();
  } );
  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle( 'Auth Service API' )
    .setDescription( 'API documentation for Auth Service' )
    .setVersion( '1.0' )
    .build();
  const document = SwaggerModule.createDocument( app, config );
  SwaggerModule.setup( 'api', app, document );

  await app.listen( process.env.PORT ?? 3000 );
}
bootstrap();
