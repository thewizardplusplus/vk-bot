export function readTimeout(name, default_timeout) {
  const timeout = parseInt(process.env[name], 10)
  return Number.isFinite(timeout) && timeout > 0 ? timeout : default_timeout
}

export function withTimeout(promise, timeout, message) {
  let timeout_id
  const timeout_promise = new Promise((resolve, reject) => {
    timeout_id = setTimeout(() => reject(new Error(message)), timeout)
  })

  return Promise.race([promise, timeout_promise]).then(
    result => {
      clearTimeout(timeout_id)
      return result
    },
    error => {
      clearTimeout(timeout_id)
      throw error
    },
  )
}
