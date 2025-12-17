"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgendaModule = void 0;
const common_1 = require("@nestjs/common");
const agenda_controller_1 = require("./controllers/agenda.controller");
const agenda_service_1 = require("./services/agenda.service");
const agenda_repository_1 = require("./repositories/agenda.repository");
const in_memory_repository_1 = require("./repositories/in-memory.repository");
const aws_config_service_1 = require("../../shared/config/services/aws-config.service");
const dynamo_service_1 = require("../../shared/config/services/dynamo.service");
const config_module_1 = require("../../shared/config/config.module");
let AgendaModule = class AgendaModule {
};
exports.AgendaModule = AgendaModule;
exports.AgendaModule = AgendaModule = __decorate([
    (0, common_1.Module)({
        imports: [config_module_1.ConfigModule],
        controllers: [agenda_controller_1.AgendaController],
        providers: [
            agenda_service_1.AgendaService,
            {
                provide: agenda_repository_1.AgendaRepository,
                useFactory: (dynamo, cfg) => {
                    const useInMemory = process.env.USE_IN_MEMORY === 'true';
                    if (useInMemory)
                        return new in_memory_repository_1.InMemoryAgendaRepository();
                    return new agenda_repository_1.AgendaRepository(dynamo, cfg);
                },
                inject: [dynamo_service_1.DynamoService, aws_config_service_1.AwsConfigService]
            }
        ]
    })
], AgendaModule);
