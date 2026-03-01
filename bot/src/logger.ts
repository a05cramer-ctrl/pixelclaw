import fs from 'fs'
import path from 'path'

const LOG_FILE = path.resolve(process.env.LOG_FILE ?? 'oneclaw.log')

function timestamp(): string {
  return new Date().toISOString()
}

function write(level: string, msg: string, data?: object) {
  const line = JSON.stringify({ ts: timestamp(), level, msg, ...data })
  console.log(line)
  fs.appendFileSync(LOG_FILE, line + '\n')
}

export const log = {
  info:  (msg: string, data?: object) => write('INFO',  msg, data),
  warn:  (msg: string, data?: object) => write('WARN',  msg, data),
  error: (msg: string, data?: object) => write('ERROR', msg, data),
  cycle: (data: {
    balanceSol: number
    buyAmountSol: number
    tokensBought: number
    tokensBurned: number
    buyTx: string
    burnTx: string
    source: 'bonding_curve' | 'jupiter'
  }) => write('CYCLE', '✓ cycle complete', data),
}
