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
exports.TableBootstrapService = void 0;
const common_1 = require("@nestjs/common");
const aws_config_service_1 = require("./aws-config.service");
const dynamo_service_1 = require("./dynamo.service");
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
let TableBootstrapService = class TableBootstrapService {
    constructor(cfg, dynamo) {
        this.cfg = cfg;
        this.dynamo = dynamo;
    }
    async onModuleInit() {
        const table = this.cfg.table;
        try {
            await this.dynamo.rawClient.send(new client_dynamodb_1.DescribeTableCommand({ TableName: table }));
            return;
        }
        catch { }
        try {
            await this.dynamo.rawClient.send(new client_dynamodb_1.CreateTableCommand({
                TableName: table,
                BillingMode: 'PAY_PER_REQUEST',
                AttributeDefinitions: [
                    { AttributeName: 'pk', AttributeType: 'S' },
                    { AttributeName: 'sk', AttributeType: 'S' },
                    { AttributeName: 'status', AttributeType: 'S' },
                    { AttributeName: 'createdAt', AttributeType: 'S' }
                ],
                KeySchema: [
                    { AttributeName: 'pk', KeyType: 'HASH' },
                    { AttributeName: 'sk', KeyType: 'RANGE' }
                ],
                GlobalSecondaryIndexes: [
                    {
                        IndexName: 'gsi1',
                        KeySchema: [
                            { AttributeName: 'status', KeyType: 'HASH' },
                            { AttributeName: 'createdAt', KeyType: 'RANGE' }
                        ],
                        Projection: { ProjectionType: 'ALL' }
                    }
                ],
                StreamSpecification: { StreamEnabled: true, StreamViewType: 'NEW_AND_OLD_IMAGES' }
            }));
        }
        catch { }
        try {
            await this.dynamo.rawClient.send(new client_dynamodb_1.UpdateTimeToLiveCommand({ TableName: table, TimeToLiveSpecification: { AttributeName: 'ttl', Enabled: true } }));
        }
        catch { }
    }
};
exports.TableBootstrapService = TableBootstrapService;
exports.TableBootstrapService = TableBootstrapService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [aws_config_service_1.AwsConfigService, dynamo_service_1.DynamoService])
], TableBootstrapService);
