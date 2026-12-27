import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'

describe('<Blog />', () => {
  const blog = {
    id: '1',
    title: 'Component testing is done with react-testing-library',
    author: 'Ada Lovelace',
    url: 'http://example.com/component-testing',
    likes: 5,
    user: { username: 'mluukkai', name: 'Matti Luukkainen' },
  }

  test('renders title and author but not url or likes by default', () => {
    render(<Blog blog={blog} onLike={() => {}} onDelete={() => {}} />)
    expect(screen.getByText(blog.title)).toBeDefined()
    expect(screen.getByText(blog.author)).toBeDefined()
    expect(screen.queryByText(blog.url)).toBeNull()
    expect(screen.queryByText(/likes/)).toBeNull()
  })

  test('shows url and likes when the view button is clicked', async () => {
    const user = userEvent.setup()
    render(<Blog blog={blog} onLike={() => {}} onDelete={() => {}} />)
    await user.click(screen.getByText('view'))
    expect(screen.getByText(blog.url)).toBeDefined()
    expect(screen.getByText('likes')).toBeDefined()
  })

  test('calls the like handler twice when like is clicked twice', async () => {
    const user = userEvent.setup()
    let calls = 0
    render(<Blog blog={blog} onLike={() => calls++} onDelete={() => {}} />)
    await user.click(screen.getByText('view'))
    await user.click(screen.getByText('like'))
    await user.click(screen.getByText('like'))
    expect(calls).toBe(2)
  })
})

describe('<BlogForm />', () => {
  test('calls the create handler with the right details', async () => {
    const user = userEvent.setup()
    let created = null
    render(<BlogForm onCreate={(blog) => (created = blog)} />)

    await user.type(screen.getByLabelText('title'), 'Testing forms')
    await user.type(screen.getByLabelText('author'), 'Grace Hopper')
    await user.type(screen.getByLabelText('url'), 'http://example.com/forms')
    await user.click(screen.getByText('create'))

    expect(created).toEqual({
      title: 'Testing forms',
      author: 'Grace Hopper',
      url: 'http://example.com/forms',
    })
  })
})
