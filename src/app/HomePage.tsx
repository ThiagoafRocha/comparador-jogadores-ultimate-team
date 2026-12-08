import { Button } from '@/components/ui/button'

const REPO_URL = 'https://github.com/ThiagoafRocha/comparador-jogadores-ultimate-team'

/** Página provisória: o catálogo de cartas a substitui na tarefa T4. */
export function HomePage() {
  return (
    <section className="flex flex-col items-start gap-4">
      <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        Comparador de jogadores
      </h1>
      <p className="max-w-prose text-muted-foreground">
        Compare duas cartas lado a lado e veja quem é melhor em cada atributo. O catálogo e a
        comparação estão em construção.
      </p>
      <Button asChild variant="outline">
        <a href={`${REPO_URL}/tree/main/docs/specs`} target="_blank" rel="noreferrer">
          Ver especificação
        </a>
      </Button>
    </section>
  )
}
