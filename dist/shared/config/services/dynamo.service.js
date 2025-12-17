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
exports.DynamoService = void 0;
const common_1 = require("@nestjs/common");
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const aws_config_service_1 = require("./aws-config.service");
let DynamoService = class DynamoService {
    constructor(cfg) {
        this.client = new client_dynamodb_1.DynamoDBClient({ region: cfg.region, endpoint: cfg.dynamoEndpoint });
        this.doc = lib_dynamodb_1.DynamoDBDocumentClient.from(this.client, {
            marshallOptions: { removeUndefinedValues: true },
            unmarshallOptions: { wrapNumbers: false }
        });
    }
    get document() {
        return this.doc;
    }
    get rawClient() {
        return this.client;
    }
};
exports.DynamoService = DynamoService;
exports.DynamoService = DynamoService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [aws_config_service_1.AwsConfigService])
], DynamoService);
