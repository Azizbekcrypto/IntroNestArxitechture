import {  Column, Entity } from "typeorm";
import { BaseEntity } from "./Base.entity";
import { UserRole } from "src/common/enum/user-enum";


@Entity('admins')
export class AdminEntity extends BaseEntity {
  @Column({ unique: true })
  username: string;

  @Column()
  hashed_password: string;

  @Column()
  full_name: string;

  @Column()
  phone_number: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.ADMIN })
  role: UserRole;

  @Column({ default: true })
  is_active: boolean;

}