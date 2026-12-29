// Data of /benchmarks. Prices and limits are the ones printed on the official page of each provider
// (see sources) on `checkedOn`. Speeds are measured on KmerHosting servers only: never add a figure
// for another provider that we did not measure ourselves.

/** Day the official pages were read and our servers were measured. */
export const checkedOn = '2026-12-24'

/** Monthly price as published. `from`: starting price; `then`: monthly price after 24 months paid upfront; `setup`: a setup fee can be added. */
export type Offer = { provider: string; cpu: number; storage: string; traffic: string | null; price: string; from?: boolean; then?: string; setup?: boolean }

/** Offers with the same memory, by monthly price. Our own plan is added from the live catalog. */
export const sizes: ReadonlyArray<{ memory: string; plan: string; offers: Offer[] }> = [
  {
    memory: '1 GB',
    plan: 'Tiny 1G',
    offers: [
      { provider: 'Vultr', cpu: 1, storage: '25 GB', traffic: '1 TB', price: '$5.00' },
      { provider: 'DigitalOcean', cpu: 1, storage: '25 GB', traffic: '1 TB', price: '$6.00' },
      { provider: 'Hetzner', cpu: 1, storage: '20 GB', traffic: '20 TB', price: '€5.49', from: true },
      { provider: 'Amazon Lightsail', cpu: 2, storage: '40 GB', traffic: '2 TB', price: '$7.00' },
    ],
  },
  {
    memory: '2 GB',
    plan: 'Tiny 2G',
    offers: [
      { provider: 'Vultr', cpu: 1, storage: '55 GB', traffic: '2 TB', price: '$10.00' },
      { provider: 'Hetzner', cpu: 1, storage: '40 GB', traffic: '20 TB', price: '€9.99', from: true },
      { provider: 'DigitalOcean', cpu: 1, storage: '50 GB', traffic: '2 TB', price: '$12.00' },
      { provider: 'Amazon Lightsail', cpu: 2, storage: '60 GB', traffic: '3 TB', price: '$12.00' },
    ],
  },
  {
    memory: '4 GB',
    plan: 'Tiny 4G',
    offers: [
      { provider: 'OVHcloud', cpu: 2, storage: '40 GB', traffic: null, price: '$4.54', from: true },
      { provider: 'Hostinger', cpu: 1, storage: '50 GB', traffic: '4 TB', price: '$6.49', then: '$11.99' },
      { provider: 'Hetzner', cpu: 2, storage: '80 GB', traffic: '20 TB', price: '€16.99', from: true },
      { provider: 'Vultr', cpu: 2, storage: '80 GB', traffic: '3 TB', price: '$20.00' },
      { provider: 'DigitalOcean', cpu: 2, storage: '80 GB', traffic: '4 TB', price: '$24.00' },
      { provider: 'Amazon Lightsail', cpu: 2, storage: '80 GB', traffic: '4 TB', price: '$24.00' },
    ],
  },
  {
    memory: '8 GB',
    plan: 'Tiny 8G',
    offers: [
      { provider: 'Contabo', cpu: 4, storage: '100 GB', traffic: null, price: '$7.70', setup: true },
      { provider: 'OVHcloud', cpu: 4, storage: '75 GB', traffic: null, price: '$8.50', from: true },
      { provider: 'Hostinger', cpu: 2, storage: '100 GB', traffic: '8 TB', price: '$8.99', then: '$14.99' },
      { provider: 'Hetzner', cpu: 4, storage: '160 GB', traffic: '20 TB', price: '€30.49', from: true },
      { provider: 'Vultr', cpu: 4, storage: '160 GB', traffic: '4 TB', price: '$40.00' },
      { provider: 'Amazon Lightsail', cpu: 2, storage: '160 GB', traffic: '5 TB', price: '$44.00' },
      { provider: 'DigitalOcean', cpu: 4, storage: '160 GB', traffic: '5 TB', price: '$48.00' },
    ],
  },
]

/** Published availability of one server. Every provider but us gives a public IPv4 and a virtual machine. */
export const availability: ReadonlyArray<readonly [provider: string, percent: number]> = [
  ['KmerHosting', 99.5],
  ['OVHcloud', 99.9],
  ['Hostinger', 99.9],
  ['Contabo', 99.9],
  ['Hetzner', 99.9],
  ['DigitalOcean', 99.99],
  ['Vultr', 100],
  ['Amazon Lightsail', 99.5],
]

/** Our results: test (index in `tests` of lib/i18n/benchmarks.json), detail, then median, lowest and highest. */
export const results: ReadonlyArray<readonly [test: number, detail: string, median: number, low: number, high: number]> = [
  [0, '1 vCPU, sysbench events/s', 1269, 1126, 1349],
  [0, '2 vCPU, sysbench events/s', 2220, 1621, 2281],
  [1, '4 KB, IOPS', 14200, 10444, 20100],
  [2, '4 KB, IOPS', 16200, 13074, 18500],
  [3, '1 MB, MiB/s', 1044, 967, 1086],
  [4, '1 MB, MiB/s', 581, 562, 618],
  [5, 'Mbit/s', 102, 93, 122],
  [6, 'Mbit/s', 137, 78, 157],
]

export const commands = [
  'sysbench cpu --cpu-max-prime=20000 --threads=1 --time=5 run',
  'fio --name=t --filename=t --size=512M --direct=1 --ioengine=libaio --runtime=4 --time_based --rw=randread --bs=4k --iodepth=32',
  'fio --name=t --filename=t --size=512M --direct=1 --ioengine=libaio --runtime=4 --time_based --rw=read --bs=1M --iodepth=8',
  'curl -o /dev/null https://fsn1-speed.hetzner.com/100MB.bin',
].join('\n')

/** Official page of each provider, and its service level page when it has one. */
export const pages: Readonly<Record<string, { plans: string; sla?: string }>> = {
  OVHcloud: { plans: 'OVHcloud VPS' },
  Hostinger: { plans: 'Hostinger VPS' },
  Contabo: { plans: 'Contabo VPS' },
  Hetzner: { plans: 'Hetzner Cloud' },
  DigitalOcean: { plans: 'DigitalOcean Droplets', sla: 'DigitalOcean SLA' },
  Vultr: { plans: 'Vultr', sla: 'Vultr SLA' },
  'Amazon Lightsail': { plans: 'Amazon Lightsail', sla: 'Amazon Lightsail SLA' },
}

export const sources: ReadonlyArray<readonly [label: string, href: string]> = [
  ['OVHcloud VPS', 'https://www.ovhcloud.com/en/vps/'],
  ['Hostinger VPS', 'https://www.hostinger.com/vps-hosting'],
  ['Contabo VPS', 'https://contabo.com/en-us/vps/'],
  ['Hetzner Cloud', 'https://www.hetzner.com/cloud/regular-performance/'],
  ['DigitalOcean Droplets', 'https://www.digitalocean.com/pricing/droplets'],
  ['DigitalOcean SLA', 'https://www.digitalocean.com/sla/cpu-droplets'],
  ['Vultr', 'https://www.vultr.com/pricing/compute/'],
  ['Vultr SLA', 'https://www.vultr.com/company/sla/'],
  ['Amazon Lightsail', 'https://aws.amazon.com/lightsail/pricing/'],
  ['Amazon Lightsail SLA', 'https://aws.amazon.com/lightsail/sla-lightsail-instances-and-block-storage/'],
]
