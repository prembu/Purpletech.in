// Serves a throwaway copy of the back end for the browser tests, so no test enquiry reaches a real folder or mailbox.
import { spawn } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = mkdtempSync(join(tmpdir(), 'purpletech-'))
const web = join(root, 'public_html')
mkdirSync(web)
cpSync('public/api', join(web, 'api'), { recursive: true })
writeFileSync(join(web, 'ready.txt'), 'ready')
// No mail server listens on this port: enquiries are only saved.
writeFileSync(join(root, 'purpletech-config.php'), "<?php return ['per_hour' => 100, 'smtp' => ['host' => 'tcp://127.0.0.1', 'port' => 9]];")
const php = spawn('php', ['-S', `127.0.0.1:${process.argv[2]}`, '-t', web], { stdio: 'inherit' })
const end = () => { php.kill(); rmSync(root, { recursive: true, force: true }); process.exit() }
process.on('SIGTERM', end)
process.on('SIGINT', end)
