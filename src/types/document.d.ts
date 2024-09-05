export enum ComponentType {
  Title,
  Text,
  Byline,
}

export enum TitleType {
  AdventureTitle,
  AdventureSubtitle,
  SectionTitle,
  Subtitle,
}

export interface Title extends Component {
  text: string;
  type: TitleType;
}

export interface Text extends Component {
  text: string;
}

export interface Byline extends Component {
  text: string;
}

export interface Component {
  index: number;
  componentType: ComponentType;
  editing: boolean;
}

export type Page = {
  id: string;
  number: number;
  components: (Title | Text | Byline)[];
};
