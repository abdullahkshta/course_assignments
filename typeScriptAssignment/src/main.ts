interface IUser {
  id: number;
  name: string;
  phone: string;
  email: string;
}
const removeById = <T extends { id?: number }>(id: number, prop: T[]) => {
  const noteIndex = prop.findIndex((item) => {
    return item?.id === id;
  });
  if (noteIndex !== -1) {
    prop.splice(noteIndex, 1);
  }
};
class User implements IUser {
  private _age!: number;
  private _password: string;
  private _NoteBooks: NoteBook[] = [];
  constructor(
    readonly id: number,
    public name: string,
    password: string,
    public phone: string,
    public email: string,
    age: number,
  ) {
    this.id = id;
    this.name = name;
    this._password = password;
    this.phone = phone;
    this.email = email;
    this.age = age;
  }
  public get age() {
    return this._age;
  }
  public set age(TheAge: number) {
    if (TheAge < 18 || TheAge > 60) {
      throw new Error(`Can't not add User Age ${TheAge}`);
    }
    this._age = TheAge;
  }
  public displayInfo = () => {
    return {
      name: this.name,
      email: this.email,
      age: this._age,
      phone: this.phone,
    };
  };
  public addNoteBook = (NoteBook: NoteBook) => {
    this._NoteBooks.push(NoteBook);
  };
  protected removeNoteBook = (id: number) => removeById(id, this._NoteBooks);
}
class Admin extends User {
  private _Notes!: INote[];
  constructor(
    readonly id: number,
    public name: string,
    passowrd: string,
    public phone: string,
    public email: string,
    age: number,
    note: INote,
  ) {
    super(id, name, passowrd, phone, email, age);
    this._Notes = note ? [note] : [];
  }
  public removeNoteBooks = (id: number) => this.removeNoteBook(id);
}
interface INote {
  id: number;
  address: string;
  content: string;
  userId: number;
  author: User;
}
class Note implements INote {
  readonly userId: number;
  constructor(
    readonly id: number,
    public address: string,
    public content: string,
    public readonly author: User,
  ) {
    this.id = id;
    this.address = address;
    this.content = content;
    this.userId = author.id;
    this.author = author;
  }
  preview = () => {
    const result = this.content.split(" ");
    if (result.length > 3) {
      return [result[0], result[1], result[2]].join(" ");
    }
    return result.join(" ");
  };
}
class NoteBook {
  private _notes: Note[] = [];
  constructor(
    public readonly id: number,
    public name: string,
  ) {
    this.id = id;
    this.name = name;
  }
  addNote = (data: Note) => {
    const { id, address, content, author } = data;
    const note = new Note(id, address, content, author);
    this._notes.push(note);
  };
  public removeNote = (id: number) => removeById(id, this._notes);
  public getNote() {
    return this._notes;
  }
}
class Storage<T extends { id?: number }> {
  private container: T[] = [];
  constructor() {}
  public addItem = (item: T) => this.container.push(item);
  public removeItem = (id: number) => removeById(id, this.container);
  public getAllItems = () => {
    return this.container.length > 0 ? this.container : [];
  };
}
