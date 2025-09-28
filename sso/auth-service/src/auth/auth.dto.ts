import { ApiProperty } from "@nestjs/swagger";
import { IsAlpha, IsAlphanumeric, IsEmail, IsNotEmpty, IsStrongPassword } from "class-validator";
import { passwordOptions } from "src/constants/constants";

export class LoginDTO {
    @ApiProperty()
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty()
    @IsNotEmpty()
    password: string;
}

export class SignupDTO {

    @ApiProperty()
    @IsNotEmpty()
    @IsAlphanumeric()
    username: string;

    @ApiProperty()
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty()
    @IsAlpha()
    @IsNotEmpty()
    firstName: string;

    @ApiProperty()
    @IsAlpha()
    @IsNotEmpty()
    lastName: string;

    @IsStrongPassword(passwordOptions)
    @ApiProperty()
    password: string;
}

export class CheckUserEmailDTO {
    @ApiProperty()
    @IsEmail()
    email?: string;
}
