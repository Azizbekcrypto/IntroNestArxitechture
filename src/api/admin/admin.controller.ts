import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Res,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { RolesGuard } from '../../common/guard/roles.guard';
import { AuthGuard } from '../../common/guard/auth.guard';
import { Roles } from 'src/common/decorator/roles-decorator';
import { UserRole } from 'src/common/enum/user-enum';
import { SignInDto } from './dto/signin-admin.dto';
import type { Response } from 'express';
import { ApiBearerAuth } from '@nestjs/swagger';
import { QueryPaginationDto } from 'src/common/dto/query-pagination.dto';
import { ILike } from 'typeorm';
import { CookieGetter } from 'src/common/decorator/cookie-getter-decorator';
import { AuthService } from '../auth/auht.service';
import { GetRequestUser } from 'src/common/decorator/get-request-user-decorator';
import type { IPayload } from 'src/common/interface';

@UseGuards(AuthGuard, RolesGuard)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly authService: AuthService,
  ) {}

  @Roles(UserRole.SUPER_ADMIN)
  @Post()
  @ApiBearerAuth()
  create(@Body() createAdminDto: CreateAdminDto) {
    return this.adminService.create(createAdminDto);
  }

  @Roles('public')
  @Post('signin')
  signin(
    @Body() signInDto: SignInDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.adminService.signIn(signInDto, res);
  }

  @Post('token')
  newToken(@CookieGetter('adminToken') token: string) {
    return this.authService.newToken(this.adminService.getRepository, token);
  }

  @Post('signout')
  signOut(
    @CookieGetter('adminToken') token: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.signOut(
      this.adminService.getRepository,
      token,
      res,
      'adminToken',
    );
  }

  @Roles(UserRole.SUPER_ADMIN)
  @Get()
  @ApiBearerAuth()
  findAllWithPagination(@Query() queryDto: QueryPaginationDto) {
    const { query, page, limit } = queryDto;

    const where = query
      ? { username: ILike(`%${query}%`), role: UserRole.ADMIN }
      : { role: UserRole.ADMIN };
    return this.adminService.findAllWithPagination({
      where,
      order: { created_at: 'DESC' },
      select: {
        id: true,
        username: true,
        is_active: true,
      },
      skip: page,
      take: limit,
    });
  }

  @Roles(UserRole.SUPER_ADMIN)
  @Get('all/admin')
  @ApiBearerAuth()
  findAll() {
    return this.adminService.findAll();
  }

  @Roles(UserRole.SUPER_ADMIN, 'ID')
  @Get(':id')
  @ApiBearerAuth()
  findOneById(@Param('id') id: string) {
    return this.adminService.findOneById(id);
  }

  @Roles(UserRole.SUPER_ADMIN, 'ID') /**kallani ishlating jigar */
  @Patch(':id')
  @ApiBearerAuth()
  update(
    @Param('id') id: string,
    @Body() updateAdminDto: UpdateAdminDto,
    @GetRequestUser('user') user: IPayload,
  ) {
    return this.adminService.updateAdmin(id, updateAdminDto, user);
  }

  @Roles(UserRole.SUPER_ADMIN)
  @Delete(':id')
  @ApiBearerAuth()
  remove(@Param('id') id: string) {
    return this.adminService.remove(id);
  }
}
