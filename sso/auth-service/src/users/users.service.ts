import { ConflictException, Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CheckUserEmailDTO, SignupDTO } from 'src/auth/auth.dto';
import * as bcrypt from 'bcrypt';
import { User } from 'src/entity/user.entity';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    async findByEmail(email: string): Promise<User | null> {
        return await this.userRepository
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.details', 'details')
            .where('details.email = :email', { email })
            .getOne();
    }

    async isEmailExist(email: string): Promise<boolean> {
        return await this.userRepository
            .createQueryBuilder('user')
            .leftJoin('user.details', 'details')
            .where('details.email = :email', { email })
            .getCount() > 0;
    }

    // async createUser(userData: SignupDTO): Promise < User > {
    //     // --- Check if email already exists ---
    //     if (await this.isEmailExist(userData.email)) {
    //         throw new ConflictException('Email already exists');
    //     }

    //     const user = new User();
    //     user.systemCreated = true;
    //     user.isPersonalAccount = true;

    //     // --------- Password ----------
    //     const passwordEntity = new UserPasswordEntity();
    //     passwordEntity.password = await bcrypt.hash(userData.password, 10);
    //     passwordEntity.lastChanged = new Date();
    //     user.password = passwordEntity;

    //     // --------- Details ----------
    //     const details = new UserDetailsEntity();
    //     details.email = userData.email;
    //     details.firstName = userData.firstName;
    //     details.lastName = userData.lastName;
    //     user.details = details;

    //     // --------- Audit ----------
    //     const audit = new UserAuditEntity();
    //     audit.createdBy = 'self';
    //     user.audit = audit;

    //     // --------- Default settings & security ----------
    //     user.settings = new UserSettingsEntity();
    //     user.security = new UserSecurityEntity();

    //     return await this.userRepository.save(user);
    // }
    

    async updateUser(userId: string, userData: Partial<SignupDTO>): Promise<any> {
       
    }
}
