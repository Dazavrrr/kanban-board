import { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useBoardStore } from './store/useBoardStore';
import './App.css';

type Card = {
  _id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  order: number;
};

type Board = {
  _id: string;
  publicId: string;
  name: string;
  cards: Card[];
};

function DraggableCard({
  card,
  onEdit,
  onDelete,
}: {
  card: Card;
  onEdit: (card: Card) => void;
  onDelete: (cardId: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card._id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <article ref={setNodeRef} style={style} className="kanban-card">
      <div className="card-header">
        <h4>{card.title}</h4>

        <button
          ref={setActivatorNodeRef}
          type="button"
          className="drag-handle"
          {...attributes}
          {...listeners}
          aria-label="Drag card"
        >
          ⋮⋮
        </button>
      </div>

      <p>{card.description}</p>

      <div className="card-actions">
        <button type="button" onClick={() => onEdit(card)}>
          Edit
        </button>

        <button type="button" onClick={() => onDelete(card._id)}>
          Delete
        </button>
      </div>
    </article>
  );
}

function DroppableColumn({
  id,
  title,
  cards,
  children,
}: {
  id: Card['status'];
  title: string;
  cards: Card[];
  children: React.ReactNode;
}) {
  const { setNodeRef } = useDroppable({
    id,
  });

  return (
    <div ref={setNodeRef} className="kanban-column">
      <h3>{title}</h3>

      <SortableContext
        items={cards.map((card) => card._id)}
        strategy={verticalListSortingStrategy}
      >
        {children}
      </SortableContext>
    </div>
  );
}

export default function App() {
  const [error, setError] = useState('');
  const [newBoardName, setNewBoardName] = useState('');
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardDescription, setNewCardDescription] = useState('');
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  const { board, boardId, setBoard, setBoardId } = useBoardStore();

  useEffect(() => {
    if (!boardId || board) {
      return;
    }

    const loadBoard = async () => {
      try {
        const response = await fetch(`http://localhost:3001/boards/${boardId}`);

        if (!response.ok) {
          return;
        }

        const data: Board = await response.json();

        setBoard(data);
      } catch {
        return;
      }
    };

    loadBoard();
  }, [boardId, board, setBoard]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );

  const activeCard =
    board?.cards.find((card) => card._id === activeCardId) ?? null;

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');

    try {
      const response = await fetch(`http://localhost:3001/boards/${boardId}`);

      if (!response.ok) {
        throw new Error('Board not found');
      }

      const data: Board = await response.json();

      setBoard(data);
    } catch {
      setBoard(null);
      setError('Board not found');
    }
  };

  const handleCreateBoard = async (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const response = await fetch('http://localhost:3001/boards', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: newBoardName,
      }),
    });

    if (!response.ok) {
      setError('Failed to create board');
      return;
    }

    const data: Board = await response.json();

    setBoard({
      ...data,
      cards: [],
    });
    setBoardId(data.publicId);
    setNewBoardName('');
    setError('');
  };

  const handleEditBoard = async () => {
    if (!board) {
      return;
    }

    const newName = prompt('New board name', board.name);

    if (newName === null || newName === '') {
      return;
    }

    const response = await fetch(
      `http://localhost:3001/boards/${board.publicId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newName,
        }),
      },
    );

    if (!response.ok) {
      return;
    }

    const updatedBoard = await response.json();

    setBoard({
      ...board,
      name: updatedBoard.name,
    });
  };

  const handleDeleteBoard = async () => {
    if (!board) {
      return;
    }

    const response = await fetch(
      `http://localhost:3001/boards/${board.publicId}`,
      {
        method: 'DELETE',
      },
    );

    if (!response.ok) {
      return;
    }

    setBoard(null);
    setBoardId('');
  };

  const handleCreateCard = async (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!board) {
      return;
    }

    const response = await fetch(
      `http://localhost:3001/boards/${board.publicId}/cards`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: newCardTitle,
          description: newCardDescription,
        }),
      },
    );

    if (!response.ok) {
      setError('Failed to create card');
      return;
    }

    const newCard: Card = await response.json();

    setBoard({
      ...board,
      cards: [...board.cards, newCard],
    });

    setNewCardTitle('');
    setNewCardDescription('');
    setError('');
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!board) {
      return;
    }

    const response = await fetch(
      `http://localhost:3001/boards/cards/${cardId}`,
      {
        method: 'DELETE',
      },
    );

    if (!response.ok) {
      return;
    }

    setBoard({
      ...board,
      cards: board.cards.filter((card) => card._id !== cardId),
    });
  };

  const handleEditCard = async (card: Card) => {
    if (!board) {
      return;
    }

    const newTitle = prompt('New card title', card.title);
    const newDescription = prompt('New card description', card.description);

    if (newTitle === null || newDescription === null) {
      return;
    }

    const response = await fetch(
      `http://localhost:3001/boards/cards/${card._id}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: newTitle,
          description: newDescription,
        }),
      },
    );

    if (!response.ok) {
      return;
    }

    const updatedCard: Card = await response.json();

    setBoard({
      ...board,
      cards: board.cards.map((currentCard) =>
        currentCard._id === updatedCard._id ? updatedCard : currentCard,
      ),
    });
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveCardId(String(event.active.id));
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveCardId(null);

    const { active, over } = event;

    if (!board || !over) {
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);

    const activeCard = board.cards.find((card) => card._id === activeId);

    if (!activeCard) {
      return;
    }

    const overCard = board.cards.find((card) => card._id === overId);

    const newStatus: Card['status'] = overCard
      ? overCard.status
      : (overId as Card['status']);

    const sourceCards = board.cards
      .filter((card) => card.status === activeCard.status)
      .sort((a, b) => a.order - b.order);

    const targetCards = board.cards
      .filter((card) => card.status === newStatus)
      .sort((a, b) => a.order - b.order);

    let changedCards: Card[];

    if (activeCard.status === newStatus) {
      const oldIndex = sourceCards.findIndex((card) => card._id === activeId);

      const newIndex = overCard
        ? sourceCards.findIndex((card) => card._id === overId)
        : sourceCards.length - 1;

      const reorderedCards = arrayMove(sourceCards, oldIndex, newIndex);

      changedCards = reorderedCards.map((card, index) => ({
        ...card,
        order: index,
      }));
    } else {
      const newSourceCards = sourceCards
        .filter((card) => card._id !== activeId)
        .map((card, index) => ({
          ...card,
          order: index,
        }));

      const insertIndex = overCard
        ? targetCards.findIndex((card) => card._id === overId)
        : targetCards.length;

      const movedCard = {
        ...activeCard,
        status: newStatus,
      };

      const newTargetCards = [...targetCards];

      newTargetCards.splice(insertIndex, 0, movedCard);

      const reorderedTargetCards = newTargetCards.map((card, index) => ({
        ...card,
        status: newStatus,
        order: index,
      }));

      changedCards = [...newSourceCards, ...reorderedTargetCards];
    }

    const changedIds = new Set(changedCards.map((card) => card._id));

    setBoard({
      ...board,
      cards: [
        ...board.cards.filter((card) => !changedIds.has(card._id)),
        ...changedCards,
      ],
    });

    await Promise.all(
      changedCards.map((card) =>
        fetch(`http://localhost:3001/boards/cards/${card._id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: card.title,
            description: card.description,
            status: card.status,
            order: card.order,
          }),
        }),
      ),
    );
  };

  const todoCards = board?.cards.filter((card) => card.status === 'todo') ?? [];

  const inProgressCards =
    board?.cards.filter((card) => card.status === 'in-progress') ?? [];

  const doneCards = board?.cards.filter((card) => card.status === 'done') ?? [];

  return (
    <main>
      <h1>Kanban Board</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter board ID"
          value={boardId}
          onChange={(event) => setBoardId(event.target.value)}
        />

        <button type="submit">Open board</button>
      </form>

      <form onSubmit={handleCreateBoard}>
        <input
          type="text"
          placeholder="Board name"
          value={newBoardName}
          onChange={(event) => setNewBoardName(event.target.value)}
        />

        <button type="submit">Create board</button>
      </form>

      {error && <p>{error}</p>}

      {board && (
        <section>
          <h2>{board.name}</h2>
          <p className="board-id">
            Board ID: <strong>{board.publicId}</strong>
          </p>

          <button type="button" onClick={handleEditBoard}>
            Rename board
          </button>
          <button type="button" onClick={handleDeleteBoard}>
            Delete board
          </button>

          <form onSubmit={handleCreateCard}>
            <input
              type="text"
              placeholder="Card title"
              value={newCardTitle}
              onChange={(event) => setNewCardTitle(event.target.value)}
            />
            <input
              type="text"
              placeholder="Card description"
              value={newCardDescription}
              onChange={(event) => setNewCardDescription(event.target.value)}
            />

            <button type="submit">Add card</button>
          </form>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="board-columns">
              <DroppableColumn id="todo" title="To Do" cards={todoCards}>
                {todoCards.map((card) => (
                  <DraggableCard
                    key={card._id}
                    card={card}
                    onEdit={handleEditCard}
                    onDelete={handleDeleteCard}
                  />
                ))}
              </DroppableColumn>

              <DroppableColumn
                id="in-progress"
                title="In Progress"
                cards={inProgressCards}
              >
                {inProgressCards.map((card) => (
                  <DraggableCard
                    key={card._id}
                    card={card}
                    onEdit={handleEditCard}
                    onDelete={handleDeleteCard}
                  />
                ))}
              </DroppableColumn>

              <DroppableColumn id="done" title="Done" cards={doneCards}>
                {doneCards.map((card) => (
                  <DraggableCard
                    key={card._id}
                    card={card}
                    onEdit={handleEditCard}
                    onDelete={handleDeleteCard}
                  />
                ))}
              </DroppableColumn>
            </div>
            <DragOverlay>
              {activeCard ? (
                <article className="kanban-card kanban-card--overlay">
                  <h4>{activeCard.title}</h4>
                  <p>{activeCard.description}</p>
                </article>
              ) : null}
            </DragOverlay>
          </DndContext>
        </section>
      )}
    </main>
  );
}
