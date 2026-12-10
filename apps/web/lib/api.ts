import {
  apiResponse,
  extractErrorFromResponse,
  isAbortError,
  rpcInitOptions,
  type ApiRequestOptions,
} from "@krew/infra/api-error"

import {
  apiClient,
  createApiClient,
  type ApiClient,
  type CreateApiClientOptions,
} from "./api-client"

export {
  ApiClient,
  type ApiRequestOptions,
  apiClient,
  apiResponse,
  createApiClient,
  type CreateApiClientOptions,
  extractErrorFromResponse,
  isAbortError,
  rpcInitOptions,
}
