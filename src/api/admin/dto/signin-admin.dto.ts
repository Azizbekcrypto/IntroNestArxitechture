import { OmitType } from '@nestjs/swagger';
import { CreateAdminDto } from './create-admin.dto';

export class SignInDto extends OmitType(CreateAdminDto, [
  'full_name', 'phone_number'
] as const) {}
