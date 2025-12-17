import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge'

const busName = process.env.EVENT_BUS_NAME || 'agenda-bus'
const region = process.env.AWS_REGION || 'us-east-1'
const client = new EventBridgeClient({ region })

export const handler = async (event: any) => {
  const entries = [] as any[]
  for (const record of event.Records || []) {
    const ddb = record.dynamodb
    const detail = { newImage: ddb.NewImage, oldImage: ddb.OldImage, eventName: record.eventName }
    entries.push({ Source: 'agenda.stream', DetailType: 'AgendaChange', Detail: JSON.stringify(detail), EventBusName: busName })
  }
  if (entries.length === 0) return { published: 0 }
  const res = await client.send(new PutEventsCommand({ Entries: entries }))
  if ((res.FailedEntryCount || 0) > 0) throw new Error('Failed to publish events')
  return { published: entries.length }
}
