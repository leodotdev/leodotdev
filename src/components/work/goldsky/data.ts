// /work/goldsky's data: what the Figma file's two views show (file
// `2KjybjwaR8j4HttUiRl5Ct`, "Goldsky"), which are real: Leo used real data
// in place of placeholder text, so the views would read as they would on
// the day (his README, March 2024). The address page is vitalik.eth's, with
// its tokens and its latest transactions as the file has them; the
// Explore page's recent searches are the file's three. What the file does
// not draw is worked out to match and marked so: the dropdown's Best, Top,
// and Rising lists (well-known public addresses, labelled as Etherscan
// labels them), and the address page's Portfolio and Activity tabs.

export type Address = {
  address: string
  /** Its ENS name or public label, under the address. */
  name?: string
}

export const VITALIK = "0xd8da6bf26964af9d7eed9e03e53415d37aa96045"

/** The dropdown's lists. Recent is the file's; the others are worked out. */
export const LISTS: Record<
  "Recent" | "Best" | "Top" | "Rising",
  Array<Address>
> = {
  Recent: [
    { address: VITALIK, name: "vitalik.eth" },
    { address: "0x00000000219ab540356cBB839Cbe05303d7705Fa" },
    {
      address: "0x40B38765696e3d5d8d9d834D8AaD4bB6e418E489",
      name: "Robinhood",
    },
  ],
  Best: [
    {
      address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
      name: "Wrapped Ether",
    },
    {
      address: "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
      name: "Uniswap V2: Router 2",
    },
    {
      address: "0xae7ab96520DE3A18E5e111B5EaAb095312D7fE84",
      name: "Lido: stETH Token",
    },
  ],
  Top: [
    {
      address: "0x00000000219ab540356cBB839Cbe05303d7705Fa",
      name: "Beacon Deposit Contract",
    },
    {
      address: "0x28C6c06298d514Db089934071355E5743bf21d60",
      name: "Binance 14",
    },
    {
      address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
      name: "Wrapped Ether",
    },
  ],
  Rising: [
    {
      address: "0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD",
      name: "Uniswap: Universal Router",
    },
    {
      address: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
      name: "Tether: USDT Stablecoin",
    },
    {
      address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      name: "Circle: USDC Token",
    },
  ],
}

/** Every address the search knows, for partial results. */
export const KNOWN: Array<Address> = Object.values(LISTS)
  .flat()
  .filter(
    (a, i, all) =>
      all.findIndex(
        (b) => b.address.toLowerCase() === a.address.toLowerCase()
      ) === i
  )

/** The network's metrics in the dropdown, as the file has them. */
export const NETWORK = {
  daily: "1.3M",
  price: "$3,333.23",
  cap: "$400.27B",
  blocks: "19,473,232",
  blockTime: "12.3s",
  wallets: "324,726,438",
}

export type Token = {
  symbol: string
  icon: string
  price: string
  balance: string
  value: string
}

export const TOKENS: Array<Token> = [
  {
    symbol: "ETH",
    icon: "eth",
    price: "$3,499.91",
    balance: "955.6363",
    value: "$3.34M",
  },
  {
    symbol: "KNC",
    icon: "knc",
    price: "$0.825",
    balance: "700,000",
    value: "$577,787.70",
  },
  {
    symbol: "WETH",
    icon: "weth",
    price: "$0.825",
    balance: "88.4979",
    value: "$310,955.04",
  },
  {
    symbol: "OMG",
    icon: "omg",
    price: "$1.03",
    balance: "123,646.2534",
    value: "$127,355.64",
  },
  {
    symbol: "USDC",
    icon: "usdc",
    price: "$1.00",
    balance: "84,326.3413",
    value: "$84,307.79",
  },
]

export type Txn = {
  hash: string
  age: string
  method: string
  /** The block, or "Pending". */
  block: string
  from: string
  dir: "In" | "Out"
  to: string
  value: string
  fee: string
}

export const TXNS: Array<Txn> = [
  {
    hash: "0x72cd3aa3d135e8fb27cd38a92de6cab3e35176d810ddcafdb0795a34a703cfb7",
    age: "16h ago",
    method: "0x03624835",
    block: "Pending",
    from: "0x48E3840843F3F8CEb11Af134f94cAaD767F151CD",
    dir: "In",
    to: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
    value: "0 ETH",
    fee: "Pending",
  },
  {
    hash: "0x463a06ea4e748d27d68acdde5fe4c921940caf058a2ec76485935572769dbe3c",
    age: "24m ago",
    method: "0x03624835",
    block: "Pending",
    from: "0xe3bE1eac4D051474c18C4AdD744fb971d71c4c61",
    dir: "In",
    to: "vitalik.eth",
    value: "68 wei",
    fee: "Pending",
  },
  {
    hash: "0x56f850dbc9b8849ca79d2de07e356ada3455c20c78a49c4f2d2614165595bbce",
    age: "9h ago",
    method: "Transfer*",
    block: "19479591",
    from: "0xbDf0F6728F33C000395a5BCfd04a1EaA4Dd986E3",
    dir: "In",
    to: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
    value: "0.002 ETH",
    fee: "0.00066965",
  },
  {
    hash: "0x5277091b9fd1f442313ed542c538ab74828a5c631d0a00e42b72ef75c478977b",
    age: "12h ago",
    method: "Ping",
    block: "19478041",
    from: "0xbDf0F6728F33C000395a5BCfd04a1EaA4Dd986E3",
    dir: "In",
    to: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
    value: "0.001 ETH",
    fee: "0.00082542",
  },
  {
    hash: "0xa43f693eebc14c885f2db33098a521f57cd60e2f35a6cec2c4fb96d48a66a289",
    age: "13h ago",
    method: "Bid",
    block: "19477691",
    from: "0xE151F9455D163f9bfC686F183279227B288cA1C4",
    dir: "Out",
    to: "Wrapped Ether",
    value: "100 ETH",
    fee: "0.00215793",
  },
]

/** vitalik.eth's profile, as the file's address page has it. */
export const PROFILE = {
  badges: [
    ["Ethereum", "Network"],
    ["@vitalik.eth", "Warpcast"],
    ["@vitalik", "hey.xyz"],
    ["Grantee", "Gitcoin"],
  ],
  total: "$5.54M",
  split: ["91.97%", "5.29%", "2.74%"],
  metrics: [
    ["Tokens", "150"],
    ["Transactions", "3,849"],
    ["Transfers", "140,180"],
    ["Gas Used", "744M"],
    ["Domains", "40"],
    ["Chains", "23"],
  ],
}
