import type { AxiosRequestConfig } from 'axios'

export interface RequestOptions extends AxiosRequestConfig {
  mock?: boolean
  skipErrorHandler?: boolean
}
