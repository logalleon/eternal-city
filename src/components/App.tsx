import { Dispatch, useContext } from "react"
import { Mode, UserInterfaceActions, UserInterfaceActionTypes, UserInterfaceContext, UserInterfaceDispatchContext, UserInterfaceState } from "../store/UserInterface"

export const App = () => {

  const userInterfaceState = useContext<UserInterfaceState>(UserInterfaceContext)
  const userInterfaceDispatch = useContext<Dispatch<UserInterfaceActions>>(UserInterfaceDispatchContext);

  const toggleMode = () => {
    if (userInterfaceState.mode === Mode.EditingMode) {
      userInterfaceDispatch({ type: UserInterfaceActionTypes.SET_MODE, payload: Mode.ViewingMode });
    } else {
      userInterfaceDispatch({ type: UserInterfaceActionTypes.SET_MODE, payload: Mode.EditingMode });
    }
  }    

  return <div>
    <h1>Hello from vite</h1>
    <h2>Mode is {userInterfaceState.mode}</h2>
    <button onClick={toggleMode}>
      Toggle Mode
    </button>
    </div>
}