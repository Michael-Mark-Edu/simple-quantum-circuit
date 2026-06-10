class Complex {
    public re: number
    public im: number

    public constructor(re: number, im: number) {
        this.re = re
        this.im = im
    }

    public toString(decimalPoints: number | null = null): string {
        if (decimalPoints === null) {
            if (this.im >= 0) {
                return `${this.re}+${this.im}i`
            } else {
                return `${this.re}-${-this.im}i`
            }
        } else {
            if (this.im >= 0) {
                return `${this.re.toFixed(decimalPoints)}+${this.im.toFixed(decimalPoints)}i`
            } else {
                return `${this.re.toFixed(decimalPoints)}-${(-this.im).toFixed(decimalPoints)}i`
            }
        }
    }

    public Add(b: Complex): Complex {
        return new Complex(this.re + b.re, this.im + b.im)
    }

    public Mult(b: Complex): Complex {
        return new Complex(this.re * b.re - this.im * b.im, this.re * b.im + this.im * b.re)
    }

    public Conjugate(): Complex {
        return new Complex(this.re, -this.im)
    }

    public Magnitude(): number {
        return Math.sqrt(this.re * this.re + this.im * this.im)
    }

    public SquareMagnitude() : number {
        return this.re * this.re + this.im * this.im
    }
}

export default Complex
