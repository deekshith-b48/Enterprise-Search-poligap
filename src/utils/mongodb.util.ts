import { Types } from 'mongoose';

/**
 * Utility function to serialize MongoDB documents by converting ObjectIds to strings
 * This is needed to prevent Next.js error: "Only plain objects can be passed to Client Components from Server Components"
 */
export function serializeMongoDocument<T = any>(doc: T): T {
  if (!doc || typeof doc !== 'object') {
    return doc;
  }

  if (Array.isArray(doc)) {
    return doc.map(item => serializeMongoDocument(item)) as T;
  }

  // Handle MongoDB ObjectId
  if (doc instanceof Types.ObjectId || (doc as any)?._bsontype === 'ObjectId') {
    return doc.toString() as T;
  }

  // Handle Date objects
  if (doc instanceof Date) {
    return doc.toISOString() as T;
  }

  // Handle nested objects
  const serialized: any = {};
  
  for (const [key, value] of Object.entries(doc)) {
    // Skip Mongoose internal properties
    if (key.startsWith('$') || key === '__v' || key === '_doc' || key === '$__' || key === '$isNew') {
      continue;
    }
    
    serialized[key] = serializeMongoDocument(value);
  }

  return serialized as T;
}

/**
 * Shorthand function to serialize a single MongoDB document
 */
export function serializeDoc<T = any>(doc: T): T {
  return serializeMongoDocument(doc);
}

/**
 * Shorthand function to serialize an array of MongoDB documents
 */
export function serializeDocs<T = any>(docs: T[]): T[] {
  return docs.map(doc => serializeMongoDocument(doc));
}
