import { Request, Response } from 'express';

export function handleApi<T>(handler: (req: Request) => Promise<T>) {
  return async (req: Request, res: Response) => {
    try {
      const data = await handler(req);
      if (req.method === 'GET') {
        const isSearch = req.baseUrl === '/api/search';
        res.set(
          'Cache-Control',
          isSearch ? 'private, max-age=60' : 'public, max-age=60, s-maxage=60',
        );
      }
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
