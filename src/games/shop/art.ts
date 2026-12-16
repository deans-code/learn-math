import apple from './art/apple.svg';
import assistant from './art/assistant.svg';
import banana from './art/banana.svg';
import bread from './art/bread.svg';
import carrot from './art/carrot.svg';
import cheese from './art/cheese.svg';
import cookie from './art/cookie.svg';
import juice from './art/juice.svg';
import milk from './art/milk.svg';
import type { ItemId } from './rules';

export { assistant };
export const art: Record<ItemId, string> = { apple, banana, bread, milk, cheese, juice, cookie, carrot };
