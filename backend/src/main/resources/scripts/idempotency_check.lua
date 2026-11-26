-- idempotency_check.lua
-- Atomic check-and-set for idempotency keys.
-- KEYS[1] = idempotency key
-- ARGV[1] = TTL in seconds
-- ARGV[2] = value (e.g. "PROCESSING")
--
-- Returns:
--   "OK"       – key was set (first request)
--   <existing> – key already existed (duplicate request), returns existing value

local existing = redis.call('GET', KEYS[1])
if existing then
    return existing
end

redis.call('SET', KEYS[1], ARGV[2], 'EX', tonumber(ARGV[1]))
return 'OK'
