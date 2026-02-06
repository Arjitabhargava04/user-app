import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, Repository } from 'typeorm';
import {
  PractitionerType,
  Specialization,
  User,
} from '../entities/user.entity';
import { Address } from '../entities/address.entity';
import { CreateUserDto } from '../dtos/users/create-user.dto';
import { UpdateUserDto } from '../dtos/users/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
  ) {}

  // ✅ CREATE USER
  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException(
        `User with email ${createUserDto.email} already exists`,
      );
    }

    const { address, tenantId, ...userData } = createUserDto;

    const plainPassword = `${createUserDto.firstName}@2026`;

    const user = this.userRepository.create({
      ...userData,
      specialization: userData.specialization as Specialization,
      password: plainPassword,
      tenantId: tenantId || null,
    });

    const savedUser = await this.userRepository.save(user);

    if (address) {
      const addressEntity = this.addressRepository.create({
        ...address,
        userId: savedUser.id,
        entityType: 'user',
        street: address.street || null,
        house_no: address.house_no || null,
        address_type: address.address_type || null,
        countryCode: address.countryCode ?? null,

      });

      await this.addressRepository.save(addressEntity);
    }

    return this.userRepository.findOne({
      where: { id: savedUser.id },
      relations: ['addresses'],
    });
  }

  // ✅ FIND ALL USERS
  async findAll(
    practitionerType?: string,
    tenantId?: string,
  ): Promise<User[]> {
    const allowedTypes = [
      PractitionerType.ADMIN,
      PractitionerType.TEAM_MEMBER,
      PractitionerType.PRACTICE,
    ];

    let where: FindOptionsWhere<User> | FindOptionsWhere<User>[];

    if (practitionerType) {
      if (!allowedTypes.includes(practitionerType as PractitionerType)) {
        return [];
      }
      where = { practitionerType: practitionerType as PractitionerType };
    } else {
      where = { practitionerType: In(allowedTypes) };
    }

    if (tenantId) {
      where = Array.isArray(where)
        ? where.flatMap((w) => [
            { ...w, tenantId },
            { ...w, id: tenantId },
          ])
        : [
            { ...where, tenantId },
            { ...where, id: tenantId },
          ];
    }

    return this.userRepository.find({
      where,
      relations: ['addresses'],
      order: { createdAt: 'DESC' },
    });
  }

  // ✅ FIND SINGLE USER
  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['addresses'],
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  // ✅ UPDATE USER
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    if (
      updateUserDto.email &&
      updateUserDto.email !== user.email
    ) {
      const existingUser = await this.userRepository.findOne({
        where: { email: updateUserDto.email },
      });

      if (existingUser) {
        throw new ConflictException(
          `User with email ${updateUserDto.email} already exists`,
        );
      }
    }

    Object.assign(user, updateUserDto);
    return this.userRepository.save(user);
  }

  // ✅ DELETE USER
  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
  }

  // ✅ LOGIN HELPERS
  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .leftJoinAndSelect('user.addresses', 'addresses')
      .where('user.email = :email', { email })
      .getOne();
  }

  async findByResetToken(token: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { resetPasswordToken: token },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
    });
  }
}
