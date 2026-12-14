import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Queue = {
  id: string;
  name: string;
  location: string;
  currentNumber: number;
  lastNumber: number;
  estimatedWait: number;
  isActive: boolean;
  servedAt?: number;
  released?: number[];
};

type QueueStore = {
  queues: Queue[];
  createQueue: (queue: { name: string; location: string; estimatedWait: number }) => string;
  takeNumber: (id: string) => number | null;
  restoreTicket: (id: string, ticket: number) => void;
  releaseTicket: (id: string, ticket: number) => void;
  nextCustomer: (id: string) => void;
  skipCustomer: (id: string) => void;
  resetQueue: (id: string) => void;
  toggleQueue: (id: string) => void;
  tick: (at: number) => void;
};

const seedQueues: Queue[] = [
  {
    id: 'bank-bca-sudirman',
    name: 'Bank BCA Cabang Sudirman',
    location: 'Jl. Jenderal Sudirman, Jakarta Pusat',
    currentNumber: 18,
    lastNumber: 32,
    estimatedWait: 6,
    isActive: true,
  },
  {
    id: 'bpjs-jakarta-pusat',
    name: 'BPJS Kesehatan Jakarta Pusat',
    location: 'Jl. Letjen Suprapto, Cempaka Putih',
    currentNumber: 42,
    lastNumber: 57,
    estimatedWait: 12,
    isActive: true,
  },
  {
    id: 'samsat-jakarta-selatan',
    name: 'Samsat Jakarta Selatan',
    location: 'Jl. Gatot Subroto, Pancoran',
    currentNumber: 9,
    lastNumber: 20,
    estimatedWait: 9,
    isActive: true,
  },
  {
    id: 'klinik-dr-anita',
    name: 'Klinik dr. Anita',
    location: 'Jl. Fatmawati Raya, Cilandak',
    currentNumber: 34,
    lastNumber: 35,
    estimatedWait: 15,
    isActive: true,
  },
  {
    id: 'kelurahan-kebayoran-lama',
    name: 'Kelurahan Kebayoran Lama',
    location: 'Jl. Raya Kebayoran Lama 17, Jakarta Selatan',
    currentNumber: 61,
    lastNumber: 61,
    estimatedWait: 10,
    isActive: false,
  },
];

export const formatRupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);

export const useQueueStore = create<QueueStore>()(
  persist(
    (set) => ({
  queues: seedQueues,
  createQueue: ({ name, location, estimatedWait }) => {
    const id = `queue-${Date.now()}`;
    set((state) => ({
      queues: [
        {
          id,
          name,
          location,
          currentNumber: 0,
          lastNumber: 0,
          estimatedWait,
          isActive: true,
          servedAt: Date.now(),
        },
        ...state.queues,
      ],
    }));
    return id;
  },
  takeNumber: (id) => {
    let issuedNumber: number | null = null;
    set((state) => ({
      queues: state.queues.map((queue) => {
        if (queue.id !== id || !queue.isActive) return queue;
        const nextNumber = queue.lastNumber + 1;
        issuedNumber = nextNumber;
        const idle = queue.currentNumber >= queue.lastNumber;
        const slot = queue.estimatedWait * 60000;
        const at = Date.now();
        const servedAt = idle ? Math.max(queue.servedAt ?? at, at - slot) : queue.servedAt;
        return { ...queue, lastNumber: nextNumber, servedAt };
      }),
    }));
    return issuedNumber;
  },
  restoreTicket: (id, ticket) => {
    set((state) => ({
      queues: state.queues.map((queue) =>
        queue.id === id && ticket > queue.lastNumber ? { ...queue, lastNumber: ticket } : queue,
      ),
    }));
  },
  releaseTicket: (id, ticket) => {
    set((state) => ({
      queues: state.queues.map((queue) => {
        if (queue.id !== id || ticket <= queue.currentNumber || ticket > queue.lastNumber) return queue;
        const released = new Set((queue.released ?? []).filter((n) => n > queue.currentNumber));
        released.add(ticket);
        let lastNumber = queue.lastNumber;
        while (lastNumber > queue.currentNumber && released.has(lastNumber)) {
          released.delete(lastNumber);
          lastNumber -= 1;
        }
        return { ...queue, lastNumber, released: [...released].sort((a, b) => a - b) };
      }),
    }));
  },
  nextCustomer: (id) => {
    set((state) => ({
      queues: state.queues.map((queue) => {
        if (queue.id !== id) return queue;
        if (queue.currentNumber >= queue.lastNumber) return queue;
        return { ...queue, currentNumber: queue.currentNumber + 1, servedAt: Date.now() };
      }),
    }));
  },
  skipCustomer: (id) => {
    set((state) => ({
      queues: state.queues.map((queue) => {
        if (queue.id !== id) return queue;
        if (queue.currentNumber >= queue.lastNumber) return queue;
        return { ...queue, currentNumber: queue.currentNumber + 1, servedAt: Date.now() };
      }),
    }));
  },
  resetQueue: (id) => {
    set((state) => ({
      queues: state.queues.map((queue) =>
        queue.id === id
          ? { ...queue, currentNumber: 0, lastNumber: 0, isActive: true, servedAt: Date.now() }
          : queue,
      ),
    }));
  },
  toggleQueue: (id) => {
    set((state) => ({
      queues: state.queues.map((queue) =>
        queue.id === id ? { ...queue, isActive: !queue.isActive, servedAt: Date.now() } : queue,
      ),
    }));
  },
  tick: (at) => {
    set((state) => {
      let changed = false;
      const queues = state.queues.map((queue) => {
        if (!queue.isActive) return queue;
        const slot = queue.estimatedWait * 60000;
        if (!queue.servedAt) {
          changed = true;
          return { ...queue, servedAt: at };
        }
        if (queue.currentNumber >= queue.lastNumber) {
          if (at - queue.servedAt <= slot) return queue;
          changed = true;
          return { ...queue, servedAt: at - slot };
        }
        const steps = Math.floor((at - queue.servedAt) / slot);
        if (steps <= 0) return queue;
        changed = true;
        const currentNumber = Math.min(queue.lastNumber, queue.currentNumber + steps);
        return {
          ...queue,
          currentNumber,
          servedAt: queue.servedAt + (currentNumber - queue.currentNumber) * slot,
        };
      });
      return changed ? { queues } : state;
    });
  },
    }),
    {
      name: 'peron-antrean',
      version: 1,
      storage: createJSONStorage(() => window.localStorage),
      partialize: (state) => ({ queues: state.queues }),
      skipHydration: true,
    },
  ),
);

const releasedBefore = (queue: Queue, ticketNumber: number) =>
  (queue.released ?? []).filter((n) => n > queue.currentNumber && n < ticketNumber).length;

export const waitingCount = (queue: Queue) =>
  Math.max(0, queue.lastNumber - queue.currentNumber - releasedBefore(queue, queue.lastNumber + 1));

export const getQueuePosition = (queue: Queue, ticketNumber: number | null) => {
  if (!ticketNumber) return 0;
  return Math.max(0, ticketNumber - queue.currentNumber - releasedBefore(queue, ticketNumber));
};

export const minutesUntil = (queue: Queue, ticketNumber: number, now: Date | null) => {
  const ahead = ticketNumber - queue.currentNumber - releasedBefore(queue, ticketNumber);
  if (ahead <= 0) return 0;
  const slot = queue.estimatedWait * 60000;
  const elapsed = now && queue.servedAt ? Math.min(slot, Math.max(0, now.getTime() - queue.servedAt)) : 0;
  return Math.max(0, (ahead * slot - elapsed) / 60000);
};

export const getEstimatedWait = (queue: Queue, ticketNumber: number | null) => {
  const position = getQueuePosition(queue, ticketNumber);
  return position * queue.estimatedWait;
};

export const progressFromPosition = (queue: Queue, ticketNumber: number | null) => {
  if (!ticketNumber) return 0;
  if (ticketNumber <= queue.currentNumber) return 100;
  const distance = ticketNumber - queue.currentNumber;
  const span = Math.max(1, queue.lastNumber - queue.currentNumber + 1);
  return Math.max(8, Math.min(100, Math.round(100 - ((distance - 1) / span) * 100)));
};
