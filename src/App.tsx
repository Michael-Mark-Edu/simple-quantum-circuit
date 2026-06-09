import Complex from './Complex.ts'
import Matrix from './Matrix.ts'

function App() {
    const a = new Matrix([
        [new Complex(0, 0), new Complex(0, 1)],
        [new Complex(0, -1), new Complex(0, 0)]
    ])

    const b = new Matrix([
        [new Complex(1, 0), new Complex(1, 0)],
        [new Complex(1, 0), new Complex(-1, 0)]
    ])

    const c = new Matrix([
        [new Complex(2, 0)],
        [new Complex(3, 0)]
    ])

    const d = new Matrix([
        [new Complex(2, 0), new Complex(3, 0)]
    ])

    const ab = a.Mult(b)
    const ba = b.Mult(a)
    const cd = c.Mult(d)
    const dc = d.Mult(c)

    console.log(ab.toString());
    console.log(ba.toString());
    console.log(cd.toString());
    console.log(dc.toString());

    console.log(ab.Add(ab).toString());
    console.log(ab.Add(ab).ScalarMult(new Complex(7, 0)).toString());

    return (
        <>
            <p>{ab.toString()}</p>
            <p>{ba.toString()}</p>
            <p>{cd.toString()}</p>
            <p>{dc.toString()}</p>
        </>
    )
}

export default App
