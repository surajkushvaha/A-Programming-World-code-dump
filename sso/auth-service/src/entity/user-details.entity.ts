import {
    IsAlpha, IsDate, IsEmail, IsNotEmpty, IsOptional,
    IsPhoneNumber, IsUrl, IsEnum, IsISO8601, Matches
} from 'class-validator';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum GenderEnum {
    male = 'male',
    female = 'female',
    other = 'other',
}

@Entity('user_details')
export class UserDetailsEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @Column()
    @IsPhoneNumber('ZZ' as any)
    @IsNotEmpty()
    phone: string;

    @Column()
    @IsNotEmpty()
    @Matches(/^[\p{L} .'-]+$/u, { message: 'First name contains invalid characters' })
    firstname: string;

    @Column()
    @IsNotEmpty()
    @Matches(/^[\p{L} .'-]+$/u, { message: 'Last name contains invalid characters' })
    lastname: string;

    @Column({ type: 'enum', enum: GenderEnum, nullable: true })
    @IsOptional()
    @IsEnum(GenderEnum)
    gender: GenderEnum;

    @Column({ type: 'date' })
    @IsISO8601()
    @IsNotEmpty()
    dateOfBirth: Date;

    @Column({ nullable: true })
    @IsOptional()
    statusMessage: string;

    @Column({ nullable: true })
    @IsOptional()
    @IsUrl()
    profilePicture: string;

    @Column({ nullable: true })
    @IsOptional()
    bio: string;
}
