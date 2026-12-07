import type { components, operations } from './schema'

// Generated from the API's OpenAPI spec (`pnpm web api:types`); don't redeclare these by hand.
type Schemas = components['schemas']

export type User = Schemas['UserDto']
export type Session = Schemas['SessionDto']
export type CreateUserInput = Schemas['CreateUserDto']
export type CreateSessionInput = Schemas['CreateSessionDto']
export type Author = Schemas['AuthorDto']
export type PostSummary = Schemas['PostSummaryDto']
export type Post = Schemas['PostDto']
export type PostPage = Schemas['PostPageDto']
export type Comment = Schemas['CommentDto']
export type CommentReply = Schemas['CommentReplyDto']
export type CommentPage = Schemas['CommentPageDto']
export type CreateCommentInput = Schemas['CreateCommentDto']
export type PostSort = NonNullable<NonNullable<operations['PostsController_list']['parameters']['query']>['sort']>
