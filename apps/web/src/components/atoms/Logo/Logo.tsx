import chainBottom from '../../../assets/logo/chain-bottom.svg'
import chainTop from '../../../assets/logo/chain-top.svg'
import wordmark from '../../../assets/logo/wordmark.svg'

/** The CodeConnect logo: two chain links and the wordmark, laid out as in the Figma (127×40). */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span role="img" aria-label="CodeConnect" className={`relative block h-10 w-32 shrink-0 ${className}`}>
      <span className="absolute inset-[35.48%_88.04%_6.09%_0]">
        <img src={chainBottom} alt="" className="block size-full" />
      </span>
      <span className="absolute inset-[15.11%_78.6%_26.47%_9.43%]">
        <img src={chainTop} alt="" className="block size-full" />
      </span>
      <span className="absolute inset-[0_0_0_26.88%]">
        <img src={wordmark} alt="" className="block size-full" />
      </span>
    </span>
  )
}
