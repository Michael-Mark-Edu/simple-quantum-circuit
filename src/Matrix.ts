import Complex from './Complex'

class Matrix {
    public data: Complex[][]

    public constructor(data: Complex[][]) {
        for (let i = 1; i < data.length; i++) {
            if (data[0].length != data[i].length) {
                throw 'Matrix constructor was given rows of unequal height'
            }
        }

        this.data = data
    }

    public toString(): string {
        let str = ''
        for (let i = 0; i < this.Width(); i++) {
            str += '[ '
            for (let j = 0; j < this.Height(); j++) {
                str += this.data[i][j].toString() + ' '
            }
            str += ' ]\n'
        }

        return str
    }

    public Width(): number {
        return this.data.length
    }

    public Height(): number {
        return this.data[0].length
    }

    public Add(right: Matrix): Matrix {
        if (this.Height() != right.Height()) {
            throw 'Matrix addition requires equal-height matrices'
        }
        if (this.Width() != right.Width()) {
            throw 'Matrix addition requires equal-width matrices'
        }

        let data: Complex[][] = []
        for (let i = 0; i < right.Width(); i++) {
            data.push([])
            for (let j = 0; j < this.Height(); j++) {
                data[i][j] = this.data[i][j].Add(right.data[i][j])
            }
        }

        return new Matrix(data)
    }

    public Mult(right: Matrix): Matrix {
        if (this.Width() != right.Height()) {
            throw 'Left matrix must have row count equal to right matrix column count'
        }

        let data: Complex[][] = []
        for (let i = 0; i < right.Width(); i++) {
            data.push([])
            for (let j = 0; j < this.Height(); j++) {
                data[i].push(new Complex(0, 0))
                for (let k = 0; k < this.Width(); k++) {
                    data[i][j] = data[i][j].Add(this.data[k][j].Mult(right.data[i][k]))
                }
            }
        }

        return new Matrix(data)
    }

    public ScalarMult(scalar: Complex): Matrix {
        for (let i = 0; i < this.Width(); i++) {
            for (let j = 0; j < this.Height(); j++) {
                this.data[i][j] = this.data[i][j].Mult(scalar)
            }
        }

        return this
    }

    public TensorProduct(right: Matrix): Matrix {
        const final_width = this.Width() * right.Width()
        const final_height = this.Height() * right.Height()
        let data: Complex[][] = Array.from({ length: final_width }, () =>
            Array.from({ length: final_height }, () => new Complex(0, 0)
        ))

        for (let lx = 0; lx < this.Width(); lx++) {
            for (let ly = 0; ly < this.Height(); ly++) {
                for (let rx = 0; rx < right.Width(); rx++) {
                    for (let ry = 0; ry < right.Height(); ry++) {
                        data[lx * right.Width() + rx][ly * right.Height() + ry]
                            = this.data[lx][ly].Mult(right.data[rx][ry])
                    }
                }
            }
        }

        return new Matrix(data)
    }
}

export default Matrix
