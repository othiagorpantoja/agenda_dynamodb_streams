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
exports.AgendaRepository = void 0;
const common_1 = require("@nestjs/common");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const aws_config_service_1 = require("../../../shared/config/services/aws-config.service");
const dynamo_service_1 = require("../../../shared/config/services/dynamo.service");
let AgendaRepository = class AgendaRepository {
    constructor(dynamo, cfg) {
        this.gsiName = 'gsi1';
        this.doc = dynamo.document;
        this.table = cfg.table;
    }
    async put(item) {
        await this.doc.send(new lib_dynamodb_1.PutCommand({ TableName: this.table, Item: item }));
        return item;
    }
    async get(id) {
        const pk = `agenda#${id}`;
        const res = await this.doc.send(new lib_dynamodb_1.QueryCommand({
            TableName: this.table,
            KeyConditionExpression: 'pk = :pk and begins_with(sk, :skp)',
            ExpressionAttributeValues: { ':pk': pk, ':skp': 'v#' },
            Limit: 1
        }));
        return res.Items && res.Items[0] ? res.Items[0] : undefined;
    }
    async update(id, values) {
        const now = new Date().toISOString();
        const res = await this.doc.send(new lib_dynamodb_1.UpdateCommand({
            TableName: this.table,
            Key: { pk: `agenda#${id}`, sk: 'v#current' },
            UpdateExpression: 'SET #title = if_not_exists(#title, :title), #desc = if_not_exists(#desc, :desc), #status = if_not_exists(#status, :status), #scheduledAt = if_not_exists(#scheduledAt, :scheduledAt), #updatedAt = :updatedAt, #ttl = :ttl',
            ExpressionAttributeNames: { '#title': 'title', '#desc': 'description', '#status': 'status', '#scheduledAt': 'scheduledAt', '#updatedAt': 'updatedAt', '#ttl': 'ttl' },
            ExpressionAttributeValues: { ':title': values.title, ':desc': values.description, ':status': values.status, ':scheduledAt': values.scheduledAt, ':updatedAt': now, ':ttl': values.ttl ?? null },
            ReturnValues: 'ALL_NEW'
        }));
        return res.Attributes;
    }
    async delete(id) {
        await this.doc.send(new lib_dynamodb_1.DeleteCommand({ TableName: this.table, Key: { pk: `agenda#${id}`, sk: 'v#current' } }));
    }
    async listByStatus(status) {
        if (!status) {
            const res = await this.doc.send(new lib_dynamodb_1.ScanCommand({ TableName: this.table }));
            return (res.Items || []);
        }
        const res = await this.doc.send(new lib_dynamodb_1.QueryCommand({
            TableName: this.table,
            IndexName: this.gsiName,
            KeyConditionExpression: '#status = :status',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: { ':status': status }
        }));
        return (res.Items || []);
    }
};
exports.AgendaRepository = AgendaRepository;
exports.AgendaRepository = AgendaRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [dynamo_service_1.DynamoService, aws_config_service_1.AwsConfigService])
], AgendaRepository);
