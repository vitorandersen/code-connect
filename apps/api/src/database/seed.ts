import { inArray } from 'drizzle-orm';
import { hashPassword } from '../common/password.js';
import type { Database } from './database.js';
import { comments, postLikes, posts, users } from './schema.js';

/** Password of every seeded user, for logging in during development. */
export const SEED_PASSWORD = 'codeconnect123';

export const SEED_USERS = [
  { key: 'julio', name: 'Júlio Andrade' },
  { key: 'marcia', name: 'Márcia Souza' },
  { key: 'gabriel_luz', name: 'Gabriel Luz' },
  { key: 'marcela.lins', name: 'Marcela Lins' },
  { key: 'ana', name: 'Ana Ribeiro' },
] as const;

type UserKey = (typeof SEED_USERS)[number]['key'];

const emailOf = (key: UserKey) => `${key}@codeconnect.dev`;

interface SeedPost {
  author: UserKey;
  title: string;
  body: string;
  code: string;
  /** Served by the web app from apps/web/public/thumbnails. */
  thumbnailUrl: string | null;
}

const SEED_POSTS: SeedPost[] = [
  {
    author: 'julio',
    title: 'Tela de login com React e Tailwind',
    body: 'Montei uma tela de login responsiva com React, validação de formulário e um layout em cards. Aceito sugestões de melhoria!',
    thumbnailUrl: '/thumbnails/1.png',
    code: `const pluckDeep = key => obj => key.split('.').reduce((accum, key) => accum[key], obj)

const compose = (...fns) => res => fns.reduce((accum, next) => next(accum), res)

const unfold = (f, seed) => {
  const go = (f, seed, acc) => {
    const res = f(seed)
    return res ? go(f, res[1], acc.concat([res[0]])) : acc
  }
  return go(f, seed, [])
}`,
  },
  {
    author: 'marcia',
    title: 'Dashboard de upload com componentes reutilizáveis',
    body: 'Um painel de upload de arquivos com barra de progresso, notificações e componentes isolados. Tudo em React com hooks.',
    thumbnailUrl: '/thumbnails/2.jpg',
    code: `function useUpload(url) {
  const [progress, setProgress] = useState(0)

  const upload = (file) => {
    const xhr = new XMLHttpRequest()
    xhr.upload.onprogress = (e) => setProgress(e.loaded / e.total)
    xhr.open('POST', url)
    xhr.send(file)
  }

  return { progress, upload }
}`,
  },
  {
    author: 'gabriel_luz',
    title: 'Botões de controle em estilo neumórfico',
    body: 'Brincando com sombras em CSS para criar botões com efeito neumórfico. Atenção ao contraste para manter a acessibilidade!',
    thumbnailUrl: '/thumbnails/3.jpg',
    code: `.button {
  border-radius: 50%;
  background: #2d3a45;
  box-shadow:
    8px 8px 16px #1c242b,
    -8px -8px 16px #3e505f;
}

.button:focus-visible {
  outline: 2px solid #81fe88;
  outline-offset: 4px;
}`,
  },
  {
    author: 'marcela.lins',
    title: 'App de agendamento para barbearia',
    body: 'Protótipo de um app mobile para agendar horários, com calendário, lista de serviços e confirmação. Feito com React Native.',
    thumbnailUrl: '/thumbnails/4.jpg',
    code: `const slots = (start, end, minutes) => {
  const result = []
  for (let t = start; t < end; t += minutes * 60_000) {
    result.push(new Date(t))
  }
  return result
}

export default function Schedule({ day }) {
  return slots(day.opens, day.closes, 30).map((slot) => (
    <Slot key={slot.toISOString()} time={slot} />
  ))
}`,
  },
  {
    author: 'ana',
    title: 'Controles de áudio com sliders customizados',
    body: 'Sliders de volume e equalizador estilizados com CSS, mantendo o input range nativo para funcionar com teclado e leitores de tela.',
    thumbnailUrl: '/thumbnails/5.jpg',
    code: `<label for="volume">Volume</label>
<input id="volume" type="range" min="0" max="100" value="60" />

<style>
  input[type='range'] {
    accent-color: #a855f7;
    inline-size: 100%;
  }
</style>`,
  },
  {
    author: 'julio',
    title: 'Kit de componentes para painéis administrativos',
    body: 'Uma coleção de toggles, sliders e calendários para montar dashboards rapidamente. Todos com estados de foco visíveis.',
    thumbnailUrl: '/thumbnails/6.jpg',
    code: `export function Toggle({ checked, onChange, label }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    >
      {label}
    </button>
  )
}`,
  },
  {
    author: 'marcia',
    title: 'Formulários acessíveis em React',
    body: 'Como ligar mensagens de erro aos campos com aria-describedby e aria-invalid para que leitores de tela anunciem o problema.',
    thumbnailUrl: null,
    code: `function Field({ id, label, error, ...props }) {
  const errorId = \`\${id}-error\`
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && <p id={errorId} role="alert">{error}</p>}
    </>
  )
}`,
  },
  {
    author: 'gabriel_luz',
    title: 'API REST com NestJS e Drizzle ORM',
    body: 'Estruturando módulos, DTOs com validação e consultas tipadas no Postgres usando Drizzle. Bem mais simples do que eu esperava.',
    thumbnailUrl: null,
    code: `@Controller('posts')
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Get()
  list(@Query() query: ListPostsQueryDto) {
    return this.posts.list(query)
  }
}`,
  },
  {
    author: 'marcela.lins',
    title: 'Grid responsivo com CSS Grid',
    body: 'Um layout de cards que se adapta do celular ao desktop sem nenhuma media query, usando auto-fill e minmax.',
    thumbnailUrl: null,
    code: `.feed {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
}`,
  },
  {
    author: 'ana',
    title: 'Testes de componentes com Testing Library',
    body: 'Testando pelo que o usuário vê: consultas por papel e rótulo, eventos com user-event e nada de detalhes de implementação.',
    thumbnailUrl: null,
    code: `it('calls onClick when pressed', async () => {
  const onClick = vi.fn()
  render(<Button onClick={onClick}>Salvar</Button>)

  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))

  expect(onClick).toHaveBeenCalledOnce()
})`,
  },
  {
    author: 'julio',
    title: 'Debounce em campos de busca',
    body: 'Evitando requisições a cada tecla com um hook de debounce simples. Funciona muito bem com buscas no backend.',
    thumbnailUrl: null,
    code: `function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])

  return debounced
}`,
  },
  {
    author: 'marcia',
    title: 'Busca full-text no PostgreSQL',
    body: 'Usando tsvector, tsquery e índices GIN para buscar posts por título e descrição, com ranking de relevância.',
    thumbnailUrl: null,
    code: `SELECT title, ts_rank(search_vector, query) AS rank
FROM posts, to_tsquery('portuguese', 'acessib:*') AS query
WHERE search_vector @@ query
ORDER BY rank DESC
LIMIT 10;`,
  },
  {
    author: 'gabriel_luz',
    title: 'Animações suaves respeitando prefers-reduced-motion',
    body: 'Transições de entrada para cards que somem para quem prefere menos movimento. Acessibilidade também é sobre conforto.',
    thumbnailUrl: null,
    code: `.card {
  transition: transform 200ms ease, opacity 200ms ease;
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition: none;
  }
}`,
  },
  {
    author: 'marcela.lins',
    title: 'Autenticação JWT no front-end',
    body: 'Guardando o token, enviando no header Authorization com um interceptor do axios e tratando a expiração da sessão.',
    thumbnailUrl: null,
    code: `http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = \`Bearer \${token}\`
  }
  return config
})`,
  },
  {
    author: 'ana',
    title: 'Tipos utilitários do TypeScript no dia a dia',
    body: 'Pick, Omit, Partial e Record resolvem muita coisa. Alguns exemplos práticos de como evito duplicar tipos.',
    thumbnailUrl: null,
    code: `type User = { id: string; name: string; email: string; password: string }

type PublicUser = Omit<User, 'password'>
type UserPatch = Partial<Pick<User, 'name' | 'email'>>
type UsersById = Record<User['id'], PublicUser>`,
  },
  {
    author: 'julio',
    title: 'Modo escuro com variáveis CSS',
    body: 'Um tema escuro com tokens semânticos: os componentes usam nomes como surface e foreground, e a paleta muda num só lugar.',
    thumbnailUrl: null,
    code: `:root {
  --color-page: #00090e;
  --color-surface: #171d1f;
  --color-foreground: #e1e1e1;
}

body {
  background: var(--color-page);
  color: var(--color-foreground);
}`,
  },
];

interface SeedComment {
  author: UserKey;
  body: string;
  replies?: { author: UserKey; body: string }[];
}

/** The conversation from the Figma post detail screen. */
const FIGMA_THREAD: SeedComment[] = [
  {
    author: 'marcia',
    body: 'Achei muito bom seu código, @julio, parabéns!',
  },
  {
    author: 'gabriel_luz',
    body: 'Quanto tempo você levou para finalizar esse projeto?',
    replies: [{ author: 'julio', body: 'Até que foi rápido, uns 3 dias!' }],
  },
  {
    author: 'marcela.lins',
    body: 'Espero chegar um dia nesse nível! Muito bom!',
    replies: [
      {
        author: 'julio',
        body: 'Poxa, obrigado Marcela, tenho certeza que você vai mandar muito bem, se precisar de ajuda é só entrar em contato!',
      },
      { author: 'marcela.lins', body: 'Oba! Vou mandar uma mensagem!' },
    ],
  },
];

const SHORT_COMMENTS = [
  'Muito útil, obrigado por compartilhar!',
  'Vou usar isso no meu próximo projeto.',
  'Ficou bem limpo, gostei da organização.',
  'Não conhecia essa abordagem, valeu!',
];

const HOUR = 60 * 60 * 1000;

/**
 * Fills the database with demo users, posts, likes and comments. Safe to run
 * again: users are upserted by email, and their posts (with the likes and
 * comments on them) are replaced. Other users' data is left alone.
 */
export async function seed(db: Database): Promise<{ posts: number }> {
  const passwordHash = await hashPassword(SEED_PASSWORD);

  return db.transaction(async (tx) => {
    const seededUsers = await tx
      .insert(users)
      .values(
        SEED_USERS.map(({ key, name }) => ({
          name,
          email: emailOf(key),
          passwordHash,
        })),
      )
      .onConflictDoUpdate({
        target: users.email,
        set: { passwordHash },
      })
      .returning({ id: users.id, email: users.email });

    const idOf = (key: UserKey) =>
      seededUsers.find((user) => user.email === emailOf(key))!.id;
    const userIds = seededUsers.map((user) => user.id);

    // Cascades to the likes and comments on those posts.
    await tx.delete(posts).where(inArray(posts.authorId, userIds));

    // Newest first in SEED_POSTS: the first post gets the latest date.
    const now = Date.now();
    const createdPosts = await tx
      .insert(posts)
      .values(
        SEED_POSTS.map(({ author, ...post }, i) => ({
          ...post,
          authorId: idOf(author),
          createdAt: new Date(now - (i + 1) * 7 * HOUR),
        })),
      )
      .returning({ id: posts.id, createdAt: posts.createdAt });

    // A fixed, varied spread of likes so "Populares" differs from "Recentes".
    const likes = createdPosts.flatMap((post, i) =>
      SEED_USERS.filter((_, u) => (i * 7 + u * 3) % 5 < (i % 4) + 1).map(
        ({ key }) => ({ postId: post.id, userId: idOf(key) }),
      ),
    );
    if (likes.length > 0) await tx.insert(postLikes).values(likes);

    for (const [i, post] of createdPosts.entries()) {
      const thread: SeedComment[] =
        i === 0
          ? FIGMA_THREAD
          : SHORT_COMMENTS.slice(0, i % 3).map((body, c) => ({
              author: SEED_USERS[(i + c + 1) % SEED_USERS.length].key,
              body,
            }));

      let minute = 0;
      const at = () =>
        new Date(post.createdAt.getTime() + ++minute * 10 * 60_000);
      for (const comment of thread) {
        const [{ id: parentId }] = await tx
          .insert(comments)
          .values({
            postId: post.id,
            authorId: idOf(comment.author),
            body: comment.body,
            createdAt: at(),
          })
          .returning({ id: comments.id });

        for (const reply of comment.replies ?? []) {
          await tx.insert(comments).values({
            postId: post.id,
            authorId: idOf(reply.author),
            parentId,
            body: reply.body,
            createdAt: at(),
          });
        }
      }
    }

    return { posts: createdPosts.length };
  });
}
