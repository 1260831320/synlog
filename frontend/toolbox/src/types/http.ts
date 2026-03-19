export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export interface PageQuery {
  pageNum: number
  pageSize: number
}

export interface PageResult<T> extends PageQuery {
  list: T[]
  total: number
}
