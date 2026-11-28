import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="not-found-page">
      <p>404 · PAGE NOT FOUND</p>
      <h1>Not every path<br />leads somewhere.</h1>
      <Link href="/">Return to the portfolio <span>↗</span></Link>
    </main>
  )
}
