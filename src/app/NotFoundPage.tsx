import { Link } from 'react-router'
import { pageTitle } from '../shared/pageTitle'

export function NotFoundPage() {
  return (
    <>
      <title>{pageTitle('Page not found')}</title>
      <h1>Page not found</h1>
      <p>
        The page you are looking for does not exist.{' '}
        <Link to="/">Go to the Dashboard</Link>.
      </p>
    </>
  )
}
