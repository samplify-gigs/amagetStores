import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth-logic/auth.module';
import { PaymentService } from './payments.service';
import { PaymentController } from './payments.controller';

@Module({
  imports: [AuthModule],
  controllers: [PaymentController],
  providers: [PaymentService],
})
export class PaymentModule {}
