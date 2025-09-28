import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { IsAlpha, IsEmail, IsNotEmpty } from 'class-validator';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @IsNotEmpty()
  username: string;

  @Column()
  @IsNotEmpty()
  @IsAlpha()
  firstName: string;

  @Column()
  @IsNotEmpty()
  @IsAlpha()
  lastName: string;

  @Column({ unique: true })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @Column()
  password: string;

  @Column({ nullable: true })
  ssoId: string;
}