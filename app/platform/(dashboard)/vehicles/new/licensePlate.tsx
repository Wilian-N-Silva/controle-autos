import localFont from 'next/font/local'

const glFont = localFont({
  src: '../../../../../public/fonts/GlNummernschildEng.otf',
})

type Props = {
  value: string
  onChange: (value: string) => void
}

export default function LicensePlate({ value, onChange }: Props) {
  return (
    <div className="bg-black flex flex-col p-2 w-full max-w-122 rounded-2xl">
      <div className="bg-white flex flex-col rounded-lg overflow-hidden">
        {/* tarja azul */}
        <div className="flex justify-center items-center bg-blue-600 h-9 text-center">
          <span className="font-bold uppercase text-2xl leading-6">Brasil</span>
        </div>
        {/* corpo */}
        <div className="">
          <input
            className={`${glFont.className} text-black w-full text-center font-medium text-[8.5rem] leading-[6.715rem]`}
            type="text"
            maxLength={7}
            value={value}
            onChange={(e) =>
              onChange(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
            }
          />
        </div>
      </div>
    </div>
  )
}
