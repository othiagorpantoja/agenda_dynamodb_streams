"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InMemoryAgendaRepository = void 0;
const common_1 = require("@nestjs/common");
let InMemoryAgendaRepository = class InMemoryAgendaRepository {
    constructor() {
        this.items = new Map();
    }
    async put(item) {
        this.items.set(item.id, item);
        return item;
    }
    async get(id) {
        return this.items.get(id);
    }
    async update(id, values) {
        const current = this.items.get(id);
        if (!current)
            return undefined;
        const updated = { ...current, ...values };
        this.items.set(id, updated);
        return updated;
    }
    async delete(id) {
        this.items.delete(id);
    }
    async listByStatus(status) {
        const all = Array.from(this.items.values());
        return status ? all.filter(i => i.status === status) : all;
    }
};
exports.InMemoryAgendaRepository = InMemoryAgendaRepository;
exports.InMemoryAgendaRepository = InMemoryAgendaRepository = __decorate([
    (0, common_1.Injectable)()
], InMemoryAgendaRepository);
