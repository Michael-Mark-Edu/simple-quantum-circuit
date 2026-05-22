import Complex from './Complex.ts'

function App() {
    const a = new Complex(1, 3)
    const b = new Complex(2, -4)
    const c = a.Mult(b)
    const d = a.Add(b)
    const e = a.Conjugate()
    const f = a.Magnitude()
    const g = a.Mult(e)
    const h = a.SquareMagnitude()

    return (
        <>
            <h1>{a.toString()}</h1>
            <h1>{b.toString()}</h1>
            <h1>{c.toString()}</h1>
            <h1>{d.toString()}</h1>
            <h1>{e.toString()}</h1>
            <h1>{f.toString()}</h1>
            <h1>{g.toString()}</h1>
            <h1>{h.toString()}</h1>
        </>
    )
}

export default App
