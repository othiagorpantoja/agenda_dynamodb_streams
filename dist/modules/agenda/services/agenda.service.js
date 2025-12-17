"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgendaService = void 0;
const common_1 = require("@nestjs/common");
const agenda_repository_1 = require("../repositories/agenda.repository");
const crypto_1 = require("crypto");
let AgendaService = class AgendaService {
    constructor(repo) {
        this.repo = repo;
    }
    async create(dto) {
        const id = (0, crypto_1.randomUUID)();
        const now = new Date().toISOString();
        const item = {
            pk: `agenda#${id}`,
            sk: 'v#current',
            id,
            title: dto.title,
            description: dto.description,
            status: dto.status,
            scheduledAt: dto.scheduledAt,
            createdAt: now,
            updatedAt: now,
            ttl: dto.ttl
        };
        const saved = await this.repo.put(item);
        return saved;
    }
    async update(id, dto) {
        const existing = await this.repo.get(id);
        if (!existing)
            throw new common_1.NotFoundException('Agenda não encontrada');
        const updated = await this.repo.update(id, dto);
        return updated;
    }
    async findById(id) {
        const item = await this.repo.get(id);
        if (!item)
            throw new common_1.NotFoundException('Agenda não encontrada');
        return item;
    }
    async list(status) {
        return this.repo.listByStatus(status);
    }
    async delete(id) {
        const existing = await this.repo.get(id);
        if (!existing)
            throw new common_1.NotFoundException('Agenda não encontrada');
        await this.repo.delete(id);
        return { deleted: true };
    }
};
exports.AgendaService = AgendaService;
exports.AgendaService = AgendaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [agenda_repository_1.AgendaRepository])
], AgendaService);
