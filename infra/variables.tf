variable "project_name" { type = string, default = "agenda" }
variable "region" { type = string, default = "us-east-1" }
variable "event_bus_name" { type = string, default = "agenda-bus" }
variable "table_name" { type = string, default = "agenda" }
variable "lambda_name" { type = string, default = "agenda-stream-processor" }
