import { exec } from 'child-process-promise'
import { logger, inspect } from './logger'
import { readTimeout } from './timeout'

const DEFAULT_COMMAND_TIMEOUT = 30 * 1000

function runCommand(message, log_prefix = '') {
  const timeout = readTimeout('VK_BOT_COMMAND_TIMEOUT', DEFAULT_COMMAND_TIMEOUT)
  const command_promise = exec(process.env.VK_BOT_COMMAND, {
    timeout,
  }).then(result => {
    if (result.stderr !== '') {
      logger.error(
        `${log_prefix}command ${inspect(process.env.VK_BOT_COMMAND)} ` +
          `returns error: ${inspect(result.stderr)}`,
      )
    }

    return result.stdout
  })
  command_promise.childProcess.stdin.write(message)
  command_promise.childProcess.stdin.end()

  logger.info(
    `${log_prefix}command ${inspect(process.env.VK_BOT_COMMAND)} ` +
      `has been run with timeout ${timeout} ms`,
  )
  return command_promise
}

export default function makeCommandRunner(response_handler) {
  return (vk_bot, message, log_prefix = '') => {
    return runCommand(JSON.stringify(message), log_prefix).then(response =>
      response_handler(vk_bot, response, message.peer_id, log_prefix),
    )
  }
}
