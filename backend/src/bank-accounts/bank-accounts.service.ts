import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BankAccount } from './entities/bank-account.entity';
import { CreateBankAccountDto } from './dto/create-bank-account.dto';
import { UpdateBankAccountDto } from './dto/update-bank-account.dto';

@Injectable()
export class BankAccountsService {
  constructor(
    @InjectRepository(BankAccount)
    private bankAccountsRepository: Repository<BankAccount>,
  ) {}

  async create(
    createBankAccountDto: CreateBankAccountDto,
    workspaceId: string,
  ): Promise<BankAccount> {
    const bankAccount = this.bankAccountsRepository.create({
      ...createBankAccountDto,
      workspaceId,
    });
    return this.bankAccountsRepository.save(bankAccount);
  }

  async findAll(workspaceId: string): Promise<BankAccount[]> {
    return this.bankAccountsRepository.find({
      where: { workspaceId },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string, workspaceId: string): Promise<BankAccount> {
    const bankAccount = await this.bankAccountsRepository.findOne({
      where: { id, workspaceId },
    });

    if (!bankAccount) {
      throw new NotFoundException(`Bank account with ID ${id} not found`);
    }

    return bankAccount;
  }

  async update(
    id: string,
    updateBankAccountDto: UpdateBankAccountDto,
    workspaceId: string,
  ): Promise<BankAccount> {
    const bankAccount = await this.findOne(id, workspaceId);

    Object.assign(bankAccount, updateBankAccountDto);
    return this.bankAccountsRepository.save(bankAccount);
  }

  async remove(id: string, workspaceId: string): Promise<void> {
    const bankAccount = await this.findOne(id, workspaceId);
    await this.bankAccountsRepository.remove(bankAccount);
  }

  async updateBalance(
    id: string,
    amount: number,
    workspaceId: string,
  ): Promise<BankAccount> {
    const bankAccount = await this.findOne(id, workspaceId);
    bankAccount.balance = Number(bankAccount.balance) + amount;
    return this.bankAccountsRepository.save(bankAccount);
  }

  async getBalance(id: string, workspaceId: string): Promise<number> {
    const bankAccount = await this.findOne(id, workspaceId);
    return Number(bankAccount.balance);
  }
}
