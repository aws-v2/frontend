// import type { DatabaseDetails } from '@/modules/org/store/myDatabasesStore'
import type { DatabaseDetails } from "./store/myDatabaseStore"
type Snippets = Record<string, string>

export function buildSnippets(d: DatabaseDetails): Snippets {
  const host = d.host ?? '<host>'
  const port = d.port
  const user = d.username
  const name = d.databaseName
  const tls = d.tls

  switch (d.engine) {
    case 'postgresql':
      return {
        URI: `postgresql://${user}:<password>@${host}:${port}/${name}?sslmode=${tls ? 'require' : 'disable'}`,
        CLI: `psql "postgresql://${user}@${host}:${port}/${name}?sslmode=${tls ? 'require' : 'disable'}"`,
        'Node.js': `import pg from 'pg'

const client = new pg.Client({
  host: '${host}',
  port: ${port},
  database: '${name}',
  user: '${user}',
  password: process.env.DB_PASSWORD,
  ssl: ${tls},
})
await client.connect()`,
        Python: `import os
import psycopg

conn = psycopg.connect(
    host="${host}",
    port=${port},
    dbname="${name}",
    user="${user}",
    password=os.environ["DB_PASSWORD"],
    sslmode="${tls ? 'require' : 'disable'}",
)`,
      }

    case 'mysql':
      return {
        URI: `mysql://${user}:<password>@${host}:${port}/${name}`,
        CLI: `mysql -h ${host} -P ${port} -u ${user} -p ${name} --ssl-mode=${tls ? 'REQUIRED' : 'DISABLED'}`,
        'Node.js': `import mysql from 'mysql2/promise'

const conn = await mysql.createConnection({
  host: '${host}',
  port: ${port},
  database: '${name}',
  user: '${user}',
  password: process.env.DB_PASSWORD,
  ssl: ${tls ? '{}' : 'undefined'},
})`,
        Python: `import os
import mysql.connector

conn = mysql.connector.connect(
    host="${host}",
    port=${port},
    database="${name}",
    user="${user}",
    password=os.environ["DB_PASSWORD"],
    ssl_disabled=${tls ? 'False' : 'True'},
)`,
      }

    case 'mongodb':
      return {
        URI: `mongodb://${user}:<password>@${host}:${port}/${name}?tls=${tls}&authSource=${name}`,
        CLI: `mongosh "mongodb://${host}:${port}/${name}?tls=${tls}&authSource=${name}" --username ${user}`,
        'Node.js': `import { MongoClient } from 'mongodb'

const client = new MongoClient(
  \`mongodb://${user}:\${encodeURIComponent(process.env.DB_PASSWORD)}@${host}:${port}/${name}?tls=${tls}&authSource=${name}\`
)
await client.connect()`,
        Python: `import os
from urllib.parse import quote_plus
from pymongo import MongoClient

client = MongoClient(
    f"mongodb://${user}:{quote_plus(os.environ['DB_PASSWORD'])}@${host}:${port}/${name}?tls=${tls}&authSource=${name}"
)`,
      }

    default:
      return { URI: `${d.engine}://${user}:<password>@${host}:${port}/${name}` }
  }
}