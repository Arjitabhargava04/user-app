import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Patient } from '../entities/patient.entity';
import { Address } from '../entities/address.entity';
import { CreatePatientDto } from '../dtos/patients/create-patient.dto';
import { UpdatePatientDto } from '../dtos/patients/update-patient.dto';
import { PatientResponse } from '../types/patient-responses';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,

    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
  ) { }

  // ================= PRIVATE MAPPER =================
  private mapPatientResponse(
    patient: Patient,
    addresses: Address[],
  ): PatientResponse {
    return {
      id: patient.id,
      firstName: patient.firstName,
      middleName: patient.middleName,
      lastName: patient.lastName,
      email: patient.email,
      contact: patient.contact,
      dob: patient.dob,
      gender: patient.gender,
      tenantId: patient.tenantId,
      createdAt: patient.createdAt,
      updatedAt: patient.updatedAt,
      addresses,
    };
  }

  // ================= CREATE =================
  async create(
    createPatientDto: CreatePatientDto,
  ): Promise<PatientResponse> {
    const existingPatient = await this.patientRepository.findOne({
      where: { email: createPatientDto.email },
    });

    if (existingPatient) {
      throw new ConflictException(
        `Patient with email ${createPatientDto.email} already exists`,
      );
    }

    const { address, tenantId, ...patientData } = createPatientDto;

    const patient = this.patientRepository.create({
      ...patientData,
      dob: new Date(createPatientDto.dob),
      tenantId: tenantId ?? null,
    });

    const savedPatient = await this.patientRepository.save(patient);

    let addresses: Address[] = [];

    if (address) {
      try {
        await this.addressRepository.save(
          this.addressRepository.create({
            house_no: address.house_no ?? null,
            street: address.street ?? null,
            city: address.city,
            state: address.state,
            country: address.country,
            countryCode: address.countryCode ?? null,
            zipCode: address.zipCode,
            address_type: address.address_type ?? null,
            userId: savedPatient.id,
            entityType: 'patient',
          }),
        );

        addresses = await this.addressRepository.find({
          where: {
            userId: savedPatient.id,
            entityType: 'patient',
          },
        });
      } catch (error) {
        console.error('ADDRESS SAVE FAILED:', error);
      }
    }

    return this.mapPatientResponse(savedPatient, addresses);
  }

  // ================= FIND ALL =================
  async findAll(tenantId?: string): Promise<PatientResponse[]> {
    const whereClause: Partial<Patient> = {};

    if (tenantId) {
      whereClause.tenantId = tenantId;
    }

    const patients = await this.patientRepository.find({
      where: whereClause,
      order: { createdAt: 'DESC' },
    });

    return Promise.all(
      patients.map(async (patient) => {
        const addresses = await this.addressRepository.find({
          where: {
            userId: patient.id,
            entityType: 'patient',
          },
        });

        return this.mapPatientResponse(patient, addresses);
      }),
    );
  }

  // ================= FIND ONE =================
  async findOne(id: string): Promise<PatientResponse> {
    const patient = await this.patientRepository.findOne({
      where: { id },
    });

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    const addresses = await this.addressRepository.find({
      where: {
        userId: patient.id,
        entityType: 'patient',
      },
    });

    return this.mapPatientResponse(patient, addresses);
  }

  // ================= UPDATE =================
  async update(
    id: string,
    updatePatientDto: UpdatePatientDto,
  ): Promise<PatientResponse> {
    const patient = await this.patientRepository.findOne({
      where: { id },
    });

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    if (
      updatePatientDto.email &&
      updatePatientDto.email !== patient.email
    ) {
      const existingPatient = await this.patientRepository.findOne({
        where: { email: updatePatientDto.email },
      });

      if (existingPatient) {
        throw new ConflictException(
          `Patient with email ${updatePatientDto.email} already exists`,
        );
      }
    }

    const { dob, ...updateData } = updatePatientDto;

    if (dob) {
      patient.dob = new Date(dob);
    }

    Object.assign(patient, updateData);
    const updatedPatient = await this.patientRepository.save(patient);

    const addresses = await this.addressRepository.find({
      where: {
        userId: updatedPatient.id,
        entityType: 'patient',
      },
    });

    return this.mapPatientResponse(updatedPatient, addresses);
  }

  // ================= DELETE =================
  async remove(id: string): Promise<void> {
    const patient = await this.patientRepository.findOne({
      where: { id },
    });

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }
    await this.addressRepository.delete({
    userId: patient.id,
    entityType: 'patient',
    });
    await this.patientRepository.remove(patient);
  }
}
