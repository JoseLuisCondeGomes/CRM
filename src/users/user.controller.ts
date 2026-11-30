import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UserController {
    constructor(private userService: UserService) {}

    @Post()
    async create(@Body() createUserDto: CreateUserDto) {
        await this.userService.create(createUserDto);
    }

    @Get()
    async getAll(): Promise<User[]> {
        return await this.userService.findAll();
    }

    @Get(':uuid')
    async getByUuid(@Param('uuid') uuid: string): Promise<User> {
        return await this.userService.findByUuid(uuid);
    }

    @Patch(':uuid')
    async updateUser(
        @Param('uuid') uuid: string,
        @Body() updateUserDto: UpdateUserDto,
    ) {
        await this.userService.update(uuid, updateUserDto);
    }

    @Delete(':uuid')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('uuid') uuid: string): Promise<void> {
        await this.userService.remove(uuid);
    }
}
