const removeById = (id, prop) => {
    const noteIndex = prop.findIndex((item) => {
        return item?.id === id;
    });
    if (noteIndex !== -1) {
        prop.splice(noteIndex, 1);
    }
};
class User {
    id;
    name;
    phone;
    email;
    _age;
    _password;
    _NoteBooks = [];
    constructor(id, name, password, phone, email, age) {
        this.id = id;
        this.name = name;
        this.phone = phone;
        this.email = email;
        this.id = id;
        this.name = name;
        this._password = password;
        this.phone = phone;
        this.email = email;
        this.age = age;
    }
    get age() {
        return this._age;
    }
    set age(TheAge) {
        if (TheAge < 18 || TheAge > 60) {
            throw new Error(`Can't not add User Age ${TheAge}`);
        }
        this._age = TheAge;
    }
    displayInfo = () => {
        return {
            name: this.name,
            email: this.email,
            age: this._age,
            phone: this.phone,
        };
    };
    addNoteBook = (NoteBook) => {
        this._NoteBooks.push(NoteBook);
    };
    removeNoteBook = (id) => removeById(id, this._NoteBooks);
}
class Admin extends User {
    id;
    name;
    phone;
    email;
    _Notes;
    constructor(id, name, passowrd, phone, email, age, note) {
        super(id, name, passowrd, phone, email, age);
        this.id = id;
        this.name = name;
        this.phone = phone;
        this.email = email;
        this._Notes = note ? [note] : [];
    }
    removeNoteBooks = (id) => this.removeNoteBook(id);
}
class Note {
    id;
    address;
    content;
    author;
    userId;
    constructor(id, address, content, author) {
        this.id = id;
        this.address = address;
        this.content = content;
        this.author = author;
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
    id;
    name;
    _notes = [];
    constructor(id, name) {
        this.id = id;
        this.name = name;
        this.id = id;
        this.name = name;
    }
    addNote = (data) => {
        const { id, address, content, author } = data;
        const note = new Note(id, address, content, author);
        this._notes.push(note);
    };
    removeNote = (id) => removeById(id, this._notes);
    getNote() {
        return this._notes;
    }
}
class Storage {
    container = [];
    constructor() { }
    addItem = (item) => this.container.push(item);
    removeItem = (id) => removeById(id, this.container);
    getAllItems = () => {
        return this.container.length > 0 ? this.container : [];
    };
}
export {};
//# sourceMappingURL=main.js.map