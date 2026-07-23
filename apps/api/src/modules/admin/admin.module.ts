import { Module } from '@nestjs/common';
import { AdminController } from './controller/admin.controller.js';
import { AdminRepository } from './repository/admin.repository.js';
import { AdminService } from './service/admin.service.js';
import { InfraModule } from '../../infra/infra.module.js';

@Module({
  imports: [InfraModule],
  controllers: [AdminController],
  providers: [AdminRepository, AdminService],
  exports: [AdminService],
})
export class AdminModule {}
