import { useEffect, useState } from 'react'
import Person from './components/Person'
import personService from './services/persons'

const Notification = ({ message }) => {
  if (!message) {
    return null
  }
  return <div className={`notification ${message.type}`}>{message.text}</div>
}

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    personService.getAll().then((data) => setPersons(data))
  }, [])

  const notify = (text, type = 'success') => {
    setNotification({ text, type })
    setTimeout(() => setNotification(null), 5000)
  }

  const addPerson = (event) => {
    event.preventDefault()

    const existing = persons.find((person) => person.name === newName)

    if (existing) {
      const confirmed = window.confirm(
        `${newName} is already added to phonebook, replace the old number with a new one?`
      )
      if (!confirmed) {
        return
      }
      personService
        .update(existing.id, { ...existing, number: newNumber })
        .then((updated) => {
          setPersons(persons.map((p) => (p.id === updated.id ? updated : p)))
          setNewName('')
          setNewNumber('')
          notify(`Updated the number of ${updated.name}`)
        })
        .catch(() => {
          notify(`Information of ${newName} has already been removed from server`, 'error')
          setPersons(persons.filter((p) => p.id !== existing.id))
        })
      return
    }

    personService
      .create({ name: newName, number: newNumber })
      .then((created) => {
        setPersons(persons.concat(created))
        setNewName('')
        setNewNumber('')
        notify(`Added ${created.name}`)
      })
      .catch((error) => {
        notify(error.response?.data?.error || 'Something went wrong', 'error')
      })
  }

  const deletePerson = (person) => {
    if (!window.confirm(`Delete ${person.name}?`)) {
      return
    }
    personService
      .remove(person.id)
      .then(() => {
        setPersons(persons.filter((p) => p.id !== person.id))
        notify(`Deleted ${person.name}`)
      })
      .catch(() => {
        notify(`Information of ${person.name} has already been removed from server`, 'error')
        setPersons(persons.filter((p) => p.id !== person.id))
      })
  }

  const shown = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={notification} />
      <div>
        filter shown with <input value={filter} onChange={(e) => setFilter(e.target.value)} />
      </div>
      <h2>add a new</h2>
      <form onSubmit={addPerson}>
        <div>
          name: <input value={newName} onChange={(e) => setNewName(e.target.value)} />
        </div>
        <div>
          number: <input value={newNumber} onChange={(e) => setNewNumber(e.target.value)} />
        </div>
        <div>
          <button type="submit">add</button>
        </div>
      </form>
      <h2>Numbers</h2>
      <ul>
        {shown.map((person) => (
          <Person key={person.id} person={person} onDelete={deletePerson} />
        ))}
      </ul>
    </div>
  )
}

export default App
