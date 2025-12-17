resource "aws_dynamodb_table" "agenda" {
  name           = var.table_name
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "pk"
  range_key      = "sk"

  attribute { name = "pk" type = "S" }
  attribute { name = "sk" type = "S" }
  attribute { name = "status" type = "S" }
  attribute { name = "createdAt" type = "S" }

  global_secondary_index {
    name            = "gsi1"
    hash_key        = "status"
    range_key       = "createdAt"
    projection_type = "ALL"
  }

  stream_enabled   = true
  stream_view_type = "NEW_AND_OLD_IMAGES"

  ttl { attribute_name = "ttl" enabled = true }
}

resource "aws_sqs_queue" "dlq" {
  name                      = "${var.project_name}-stream-dlq"
  message_retention_seconds = 1209600
}

data "archive_file" "lambda_zip" {
  type        = "zip"
  source_dir  = "${path.module}/../stream-processor/dist"
  output_path = "${path.module}/artifacts/stream-processor.zip"
}

resource "aws_iam_role" "lambda_role" {
  name = "${var.lambda_name}-role"
  assume_role_policy = jsonencode({
    Version = "2012-10-17",
    Statement = [{ Action = "sts:AssumeRole", Effect = "Allow", Principal = { Service = "lambda.amazonaws.com" } }]
  })
}

resource "aws_iam_role_policy" "lambda_policy" {
  role = aws_iam_role.lambda_role.id
  policy = jsonencode({
    Version = "2012-10-17",
    Statement = [
      { Effect = "Allow", Action = ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"], Resource = "*" },
      { Effect = "Allow", Action = ["dynamodb:DescribeStream", "dynamodb:GetRecords", "dynamodb:GetShardIterator", "dynamodb:ListStreams"], Resource = "*" },
      { Effect = "Allow", Action = ["events:PutEvents"], Resource = "*" }
    ]
  })
}

resource "aws_lambda_function" "processor" {
  function_name = var.lambda_name
  role          = aws_iam_role.lambda_role.arn
  handler       = "index.handler"
  runtime       = "nodejs20.x"
  filename      = data.archive_file.lambda_zip.output_path
  source_code_hash = data.archive_file.lambda_zip.output_base64sha256
  environment { variables = { EVENT_BUS_NAME = var.event_bus_name, AWS_REGION = var.region } }
  dead_letter_config { target_arn = aws_sqs_queue.dlq.arn }
}

resource "aws_lambda_event_source_mapping" "ddb_stream" {
  event_source_arn  = aws_dynamodb_table.agenda.stream_arn
  function_name     = aws_lambda_function.processor.arn
  starting_position = "LATEST"
  batch_size        = 10
}

resource "aws_cloudwatch_log_group" "lambda_logs" {
  name              = "/aws/lambda/${aws_lambda_function.processor.function_name}"
  retention_in_days = 14
}

resource "aws_cloudwatch_log_group" "dlq_logs" {
  name              = "/aws/sqs/${aws_sqs_queue.dlq.name}"
  retention_in_days = 14
}

resource "aws_eventbridge_bus" "bus" {
  name = var.event_bus_name
}

output "table_name" { value = aws_dynamodb_table.agenda.name }
output "lambda_name" { value = aws_lambda_function.processor.function_name }
output "event_bus_name" { value = aws_eventbridge_bus.bus.name }
