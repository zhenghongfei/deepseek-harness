'use strict'

// Native addon replacement for openharmony-arm64, where no prebuilt
// node-addon-require-builtin binding exists. The upstream addon's sole job is
// to require Node builtin-internal modules from native code; under
// `node --expose-internals` the same is achieved with a plain require().
// Run dsh with NODE_OPTIONS=--expose-internals so this shim can resolve
// `internal/*` specifiers.

function requireBuiltin(moduleId) {
  return require(moduleId)
}

function isAllowedInternalId(moduleId) {
  return typeof moduleId === 'string' && moduleId.startsWith('internal/')
}

function getBindingInfo() {
  return { backend: 'js-expose-internals-shim', platform: process.platform }
}

exports.requireBuiltin = requireBuiltin
exports.isAllowedInternalId = isAllowedInternalId
exports.getBindingInfo = getBindingInfo
exports.default = { requireBuiltin, isAllowedInternalId, getBindingInfo }
